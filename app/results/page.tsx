'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import {
  Download,
  Save,
  FlaskConical,
  ArrowRight,
  Brain,
  Eye,
  Layers,
  ClipboardList,
  Microscope,
  Atom,
  Dna,
  ShieldCheck,
  Activity,
  ChevronLeft,
  RefreshCw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBanner } from '@/components/ui/Modal';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { formatDateTime } from '@/lib/utils';
import { AnalysisResponse } from '@/lib/types';

export default function ResultsPage() {
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [requestInfo, setRequestInfo] = useState<any>(null);

  useEffect(() => {
    try {
      const r = sessionStorage.getItem('biofilm-last-result');
      const ri = sessionStorage.getItem('biofilm-last-request');
      if (r) setResult(JSON.parse(r));
      if (ri) setRequestInfo(JSON.parse(ri));
    } catch (e) {}
  }, []);

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Card padding="lg">
          <div className="py-8">
            <div className="h-12 w-12 mx-auto rounded-lg bg-surface-muted text-ink-secondary flex items-center justify-center mb-4">
              <FlaskConical className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-ink">No analysis result</h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Run a multimodal analysis to see model output, modality evidence, and interpretation.
            </p>
            <Link href="/analyze">
              <Button className="mt-5" iconRight={<ArrowRight className="h-4 w-4" />}>
                Start Analysis
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-primary">Analysis Result</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
            <span className="font-mono">{result.analysisId}</span>
            {result.sampleId && (
              <>
                <span className="text-border">·</span>
                <span>Sample {result.sampleId}</span>
              </>
            )}
            <span className="text-border">·</span>
            <span>Generated {formatDateTime(result.completedAt || result.createdAt)}</span>
          </div>
        </div>
        <DemoBadge />
      </div>

      <ResultHero result={result} />

      <div className="mt-6">
        <Disclaimer result={result} />
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <ModalityEvidence result={result} />
          <Interpretation result={result} />
        </div>
        <div className="space-y-5">
          <ClinicalSummary requestInfo={requestInfo} />
          <Actions result={result} />
        </div>
      </div>
    </div>
  );
}

function ResultHero({ result }: { result: AnalysisResponse }) {
  const probability = result.prediction?.biofilmProbability ?? 0;
  const category = result.prediction?.riskCategory ?? 'low';
  const pct = Math.round(probability * 100);
  const accent =
    category === 'high' ? 'danger' : category === 'intermediate' ? 'warning' : 'success';

  const radialData = [
    { name: 'Probability', value: pct, fill: category === 'high' ? '#C94C4C' : category === 'intermediate' ? '#D99A2B' : '#2E8B72' },
  ];

  return (
    <div className="rounded-xl border border-border bg-white p-6 lg:p-8 shadow-card relative overflow-hidden">
      <div className="absolute -right-32 -top-32 h-72 w-72 rounded-full bg-primary-50 opacity-50 pointer-events-none" />
      <div className="grid lg:grid-cols-2 gap-8 items-center relative">
        <div>
          <p className="text-[11px] font-semibold tracking-widest uppercase text-primary">Model output</p>
          <h2 className="mt-2 text-3xl font-semibold text-ink">Biofilm-Associated Risk</h2>
          <p className="mt-2 text-sm text-ink-secondary max-w-md">
            The multimodal Transformer produced the following research prediction based on the
            supplied evidence.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge variant={accent as any} size="md" dot>
              Risk category: {category}
            </Badge>
            <Badge variant="neutral" size="md">
              Model-estimated probability
            </Badge>
          </div>

          <div className="mt-5 rounded-lg bg-surface-muted/60 border border-border-subtle p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Attention summary</p>
            <ul className="mt-2 space-y-1.5 text-sm text-ink">
              <li className="flex items-center gap-2"><Eye className="h-3.5 w-3.5 text-primary" /> Vision focused on clustered, matrix-rich regions.</li>
              <li className="flex items-center gap-2"><Atom className="h-3.5 w-3.5 text-secondary" /> Spectroscopy matched biofilm-associated spectral bands.</li>
              <li className="flex items-center gap-2"><Dna className="h-3.5 w-3.5 text-primary" /> Genomics flagged pathogen-related features.</li>
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <div className="relative h-64 w-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="68%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: '#F5FBFD' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-[11px] uppercase tracking-widest text-ink-secondary">{pct}%</p>
              <p className="text-4xl font-semibold text-ink leading-none mt-1">{pct}</p>
              <p className="text-[11px] uppercase tracking-widest text-ink-secondary mt-1">Probability</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Disclaimer({ result }: { result: AnalysisResponse }) {
  const msg = result.message || 'This probability represents model output and should not be interpreted as a confirmed clinical diagnosis. Laboratory confirmation and professional clinical judgment remain necessary.';
  return (
    <div className="rounded-lg border border-warning-100 bg-warning-50/60 p-4 sm:p-5">
      <div className="flex gap-3">
        <div className="h-8 w-8 rounded-md bg-warning-100 text-warning flex items-center justify-center shrink-0">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">Research prototype output</p>
          <p className="mt-1 text-[13px] text-ink-secondary leading-relaxed">{msg}</p>
          <div className="mt-2">
            <Badge variant="warning" size="sm" dot>
              {result.modelMode === 'demo' ? 'DEMO MODEL MODE' : 'Model mode: ' + result.modelMode}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModalityEvidence({ result }: { result: AnalysisResponse }) {
  const modalities = result.modalities;
  const items = [
    {
      key: 'microscopy',
      title: 'Microscopy',
      icon: Microscope,
      available: !!modalities?.microscopy?.available,
    },
    {
      key: 'spectroscopy',
      title: 'Spectroscopy',
      icon: Atom,
      available: !!modalities?.spectroscopy?.available,
    },
    {
      key: 'genomics',
      title: 'Genomics',
      icon: Dna,
      available: !!modalities?.genomics?.available,
    },
    {
      key: 'clinical',
      title: 'Clinical',
      icon: ClipboardList,
      available: !!modalities?.clinical?.available,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Multimodal Evidence Overview</CardTitle>
          <p className="text-sm text-ink-secondary mt-0.5">Modality availability and analysis status for this run.</p>
        </div>
      </CardHeader>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map((m) => (
          <div key={m.key} className="rounded-md border border-border-subtle bg-surface-muted/40 p-3">
            <div className="flex items-center justify-between mb-2">
              <m.icon className="h-4 w-4 text-primary" />
              <Badge variant={m.available ? 'success' : 'neutral'} size="sm" dot>
                {m.available ? 'Available' : 'Not provided'}
              </Badge>
            </div>
            <p className="text-sm font-medium text-ink">{m.title}</p>
            <p className="text-[11px] text-ink-secondary mt-0.5">
              {m.available ? 'Modality contributed to prediction' : 'Modality skipped'}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Interpretation({ result }: { result: AnalysisResponse }) {
  const attn = result.interpretation?.crossAttention;
  const modalities = ['microscopy', 'spectroscopy', 'genomics', 'clinical'];

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Microscopy Attention</CardTitle>
            <p className="text-sm text-ink-secondary mt-0.5">Visualization of where the vision encoder focused.</p>
          </div>
          <div className="flex gap-1 bg-surface-muted rounded-md p-0.5 border border-border-subtle">
            {['Original', 'Overlay', 'Heatmap'].map((opt) => (
              <button
                key={opt}
                className={`px-2.5 py-1 text-[12px] rounded font-medium ${
                  opt === 'Overlay' ? 'bg-white text-ink shadow-sm' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </CardHeader>

        <div className="relative aspect-video rounded-lg bg-gradient-to-br from-primary-50 via-surface-muted to-secondary/10 flex items-center justify-center overflow-hidden border border-border">
          <Microscope className="h-10 w-10 text-primary/40" />
          <div className="absolute inset-0 pointer-events-none">
            <svg viewBox="0 0 400 200" className="w-full h-full opacity-60">
              <defs>
                <radialGradient id="attn">
                  <stop offset="0%" stopColor="#C94C4C" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#C94C4C" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="attn2">
                  <stop offset="0%" stopColor="#D99A2B" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#D99A2B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="140" cy="100" r="80" fill="url(#attn)" />
              <circle cx="280" cy="120" r="60" fill="url(#attn2)" />
              <circle cx="200" cy="80" r="40" fill="url(#attn)" opacity="0.6" />
            </svg>
          </div>
          <p className="absolute bottom-3 left-3 text-[11px] text-ink-secondary bg-white/80 backdrop-blur px-2 py-1 rounded">
            Demo attention overlay · Microscopy view
          </p>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Cross-Modal Attention</CardTitle>
            <p className="text-sm text-ink-secondary mt-0.5">
              How strongly each modality attends to every other modality in the fusion transformer.
            </p>
          </div>
          <Badge variant="info" size="sm">Demo values</Badge>
        </CardHeader>

        <CrossAttentionMatrix attn={attn} />
        <p className="mt-3 text-[12px] text-ink-secondary leading-relaxed">
          Attention visualizations illustrate patterns used by the model and should not be interpreted as proof of biological causality.
        </p>
      </Card>
    </div>
  );
}

function CrossAttentionMatrix({ attn }: { attn: any }) {
  if (!attn || !attn.values) return <p className="text-sm text-ink-secondary">Cross-attention unavailable.</p>;

  const values: number[][] = attn.values;
  const max = Math.max(...values.flat());
  const cols = ['Microscopy', 'Spectroscopy', 'Genomics', 'Clinical'];

  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-0.5">
        <thead>
          <tr>
            <th></th>
            {cols.map((c, i) => (
              <th key={i} className="text-[11px] font-medium text-ink-secondary px-2 py-1 text-left">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cols.map((row, ri) => (
            <tr key={ri}>
              <th className="text-[11px] font-medium text-ink-secondary pr-3 text-right">{row}</th>
              {values[ri].map((v, ci) => {
                const intensity = v / max;
                return (
                  <td key={ci} className="text-center">
                    <div
                      className="h-9 w-14 rounded relative overflow-hidden"
                      style={{
                        backgroundColor: `rgba(23, 107, 135, ${0.06 + intensity * 0.7})`,
                      }}
                    >
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-medium text-navy-700">
                        {(v * 100).toFixed(0)}
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClinicalSummary({ requestInfo }: { requestInfo: any }) {
  if (!requestInfo) return null;
  const c = requestInfo.clinicalData || {};
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Clinical Context</CardTitle>
          <p className="text-sm text-ink-secondary mt-0.5">Submitted structured information.</p>
        </div>
      </CardHeader>
      <dl className="space-y-3 text-sm">
        <Row label="Infection context" value={c.infectionContext || '—'} />
        <Row label="Implant present" value={c.implantPresent ? 'Yes' : 'No'} />
        <Row label="Sample site" value={c.sampleSite || '—'} />
        <Row label="Chronicity (days)" value={c.chronicityDays ?? 0} />
        <Row label="Previous treatment" value={c.previousTreatment || '—'} />
        <Row label="Previous culture" value={c.previousCulture || '—'} />
      </dl>

      <div className="mt-4 pt-4 border-t border-border-subtle">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Additional notes</p>
        <p className="text-sm text-ink mt-1 whitespace-pre-wrap">
          {c.additionalNotes || 'No additional notes provided.'}
        </p>
      </div>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 border-b border-border-subtle last:border-0">
      <dt className="text-ink-secondary text-[13px]">{label}</dt>
      <dd className="text-ink text-[13px] font-medium text-right">{value}</dd>
    </div>
  );
}

function Actions({ result }: { result: AnalysisResponse }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Result Actions</CardTitle>
      </CardHeader>
      <div className="space-y-2.5">
        <Button fullWidth iconLeft={<Download className="h-4 w-4" />}>Download Report</Button>
        <Button fullWidth variant="outline" iconLeft={<Save className="h-4 w-4" />}>Save Analysis</Button>
        <Link href="/analyze" className="block">
          <Button fullWidth variant="outline" iconRight={<RefreshCw className="h-4 w-4" />}>New Analysis</Button>
        </Link>
        <Link href="/history" className="block">
          <Button fullWidth variant="ghost" iconRight={<ArrowRight className="h-4 w-4" />}>View History</Button>
        </Link>
      </div>
      <div className="mt-5 pt-5 border-t border-border-subtle">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
          Architecture metadata
        </div>
        <ul className="space-y-1 text-[12px] text-ink-secondary">
          <li>Fusion: Cross-Attention Transformer</li>
          <li>Encoders: Vision · Spectral · Genomic · Clinical</li>
          <li>Output: Biofilm-associated probability</li>
          <li>Modalities used: 4</li>
        </ul>
      </div>
    </Card>
  );
}
