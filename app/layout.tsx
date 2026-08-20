import type { Metadata } from 'next';
import './globals.css';
import { AnalyzeProvider } from '@/components/AnalyzeContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/ResearchFooter';

export const metadata: Metadata = {
  title: 'BiofilmAI — Multimodal Infection Intelligence',
  description:
    'Research prototype for multimodal prediction of biofilm-associated infection. Integrates microscopy, spectroscopy, genomic, and clinical data through a multimodal Transformer architecture.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <AnalyzeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AnalyzeProvider>
      </body>
    </html>
  );
}
