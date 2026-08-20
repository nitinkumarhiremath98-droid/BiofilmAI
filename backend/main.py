"""
BiofilmAI Backend — FastAPI Application

Endpoints:
    POST  /api/analyze         Run a multimodal analysis (demo mode)
    GET   /api/history         List all analyses
    GET   /api/analysis/{id}   Get a single analysis by ID
    GET   /api/health          Health check

All predictions are DEMO MODE until the real multimodal Transformer is integrated.
The API contract is designed to be compatible with the existing frontend.
"""

from __future__ import annotations

import json
import logging
import os
import sys
import time
from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from ml_manager import model_manager
from models import (
    AnalysisResponse,
    AnalysisSummary,
    HealthResponse,
    Prediction,
    ModalityInfo,
    Interpretation,
    MicroscopyAttention,
    CrossAttentionMap,
)
from storage import storage
from validation import validate_file, validate_sample_info, validate_clinical_data, basic_pii_check
from services import run_demo_inference

# ── Logging ─────────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("biofilm-ai")

# ── FastAPI app ─────────────────────────────────────────────────────────────

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=settings.DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# ── CORS ────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Error handling ──────────────────────────────────────────────────────────


class APIError(HTTPException):
    """Custom API error with structured response."""

    def __init__(self, status_code: int, detail: str, field: str = "general"):
        super().__init__(status_code=status_code, detail=detail)
        self.field = field


@app.exception_handler(APIError)
async def api_error_handler(request, exc: APIError):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": True,
            "field": exc.field,
            "message": exc.detail,
            "status_code": exc.status_code,
        },
    )


@app.exception_handler(Exception)
async def general_error_handler(request, exc: Exception):
    logger.error(f"Unhandled error: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "error": True,
            "message": "Internal server error. Analysis could not be completed.",
            "status_code": 500,
        },
    )


# ── Routes ──────────────────────────────────────────────────────────────────


@app.get("/api/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    """
    Health check endpoint.
    
    Returns the current status of the API including version and demo mode status.
    """
    model_info = model_manager.get_model_info()
    return HealthResponse(
        status="ok",
        version=settings.APP_VERSION,
        demo_mode=model_manager.is_demo,
        description=settings.DESCRIPTION,
    )


@app.post("/api/analyze", response_model=AnalysisResponse, tags=["Analysis"])
async def analyze(
    sampleInfo: str = Form(..., description="JSON string of sample information"),
    clinicalData: str = Form(..., description="JSON string of clinical data"),
    microscopy: Optional[UploadFile] = File(None, description="Microscopy image file"),
    spectroscopy: Optional[UploadFile] = File(None, description="Spectroscopy data file"),
    genomics: Optional[UploadFile] = File(None, description="Genomic data file"),
):
    """
    Run a multimodal analysis.

    Accepts:
    - sampleInfo (JSON string): Sample metadata
    - clinicalData (JSON string): Clinical data
    - microscopy (file, optional): Microscopy image (PNG, JPG, TIFF)
    - spectroscopy (file, optional): Spectroscopy data (CSV, TXT, XLSX)
    - genomics (file, optional): Genomic data (CSV, TXT, FASTA)

    Returns:
    - AnalysisResponse with prediction, modality info, and interpretation

    DEMO MODE: All predictions are simulated. No clinical diagnosis is generated.
    """
    start_time = time.time()

    # ── Parse JSON fields ───────────────────────────────────────────────
    try:
        sample_info = json.loads(sampleInfo)
    except json.JSONDecodeError:
        raise APIError(400, "Invalid JSON in sampleInfo", "sampleInfo")

    try:
        clinical_data = json.loads(clinicalData)
    except json.JSONDecodeError:
        raise APIError(400, "Invalid JSON in clinicalData", "clinicalData")

    # ── Validate inputs ─────────────────────────────────────────────────
    try:
        validate_sample_info(sample_info)
    except Exception as e:
        raise APIError(400, str(e), "sampleInfo")

    try:
        validate_clinical_data(clinical_data)
    except Exception as e:
        raise APIError(400, str(e), "clinicalData")

    # Validate files
    try:
        validate_file(
            microscopy, "microscopy",
            settings.MICROSCOPY_EXTENSIONS,
        )
    except Exception as e:
        raise APIError(400, str(e), "microscopy")

    try:
        validate_file(
            spectroscopy, "spectroscopy",
            settings.SPECTROSCOPY_EXTENSIONS,
        )
    except Exception as e:
        raise APIError(400, str(e), "spectroscopy")

    try:
        validate_file(
            genomics, "genomics",
            settings.GENOMICS_EXTENSIONS,
        )
    except Exception as e:
        raise APIError(400, str(e), "genomics")

    # PII check (warnings only)
    pii_warnings = basic_pii_check(sample_info)
    if pii_warnings:
        logger.warning(f"PII warnings: {pii_warnings}")

    # ── Run demo inference ──────────────────────────────────────────────
    try:
        response = run_demo_inference(
            sample_info=sample_info,
            clinical_data=clinical_data,
            microscopy_file=microscopy,
            spectroscopy_file=spectroscopy,
            genomics_file=genomics,
        )
    except Exception as e:
        logger.error(f"Demo inference failed: {e}")
        raise APIError(500, "AI analysis is temporarily unavailable. Please try again.", "analysis")

    # ── Store result ────────────────────────────────────────────────────
    storage.save(response)

    elapsed = time.time() - start_time
    logger.info(
        f"Analysis {response.analysis_id} completed in {elapsed:.3f}s "
        f"(probability={response.prediction.biofilm_probability}, "
        f"category={response.prediction.risk_category}, "
        f"modalities={list(response.modalities.keys())})"
    )

    return response


@app.get("/api/history", response_model=list[AnalysisSummary], tags=["History"])
async def get_history():
    """
    List all analyses (newest first).
    
    Returns a compact summary suitable for the history table.
    """
    return storage.list_all()


@app.get("/api/analysis/{analysis_id}", response_model=AnalysisResponse, tags=["Analysis"])
async def get_analysis(analysis_id: str):
    """
    Retrieve a single analysis by ID.
    
    Returns the full AnalysisResponse including prediction, modality info,
    and interpretation.
    """
    analysis = storage.get(analysis_id)
    if analysis is None:
        raise HTTPException(status_code=404, detail=f"Analysis '{analysis_id}' not found")
    return analysis


# ── Research-only endpoints (NOT connected to the clinical-facing UI) ──────

@app.post("/api/research/genomic-predict", tags=["Research"])
async def genomic_predict(body: dict):
    """
    Research-only genomic classification endpoint.

    Predicts pathogenic vs commensal status from 343 genomic-derived
    features using the trained Logistic Regression model.

    IMPORTANT: This is a research endpoint. It is NOT connected to the
    clinical-facing Results page, and its output is NOT a biofilm
    diagnosis or clinical decision.

    Request body:
        {
          "isolate_id": "string (optional identifier)",
          "features": { "<feature_name>": <numeric value>, ... }
        }

    The feature dict MUST contain exactly the 343 schema features
    (see backend/ml/artifacts/feature_schema.json). Missing, extra, or
    non-numeric features are rejected with a 400 error. Unknown features
    are never silently reordered.
    """
    from ml.inference.genomic_research_service import get_service

    service = get_service()
    if not service.is_loaded:
        raise HTTPException(
            status_code=503,
            detail="Genomic model artifact unavailable. Cannot predict. "
                   "The clinical-facing system remains in DEMO MODE.",
        )

    features = body.get("features")
    isolate_id = body.get("isolate_id")

    try:
        result = service.predict(features)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    result["isolate_id"] = isolate_id if isolate_id is not None else None
    logger.info(
        f"[research] genomic-predict isolate={isolate_id} -> {result['predicted_class']} "
        f"(P_path={result['probability_pathogenic']})"
    )
    return result


# ── Startup event ───────────────────────────────────────────────────────────

@app.on_event("startup")
async def startup_event():
    logger.info(f"BiofilmAI API v{settings.APP_VERSION} starting")
    logger.info(f"Demo mode: {settings.DEMO_MODE}")
    logger.info(f"CORS origins: {settings.CORS_ORIGINS}")
    logger.info(f"Upload limit: {settings.MAX_UPLOAD_SIZE_MB} MB")
    logger.info(f"Docs: http://{settings.HOST}:{settings.PORT}/docs")
    
    # Initialize the model manager
    logger.info("Initializing model manager...")
    model_manager.initialize()
    logger.info(f"Model mode: {model_manager.model_mode}")
    logger.info(f"Weights path: {settings.MODEL_WEIGHTS_PATH}")


# ── Main entry point ────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info",
    )