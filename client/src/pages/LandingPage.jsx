import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ArrowRight,
  Maximize2,
  Minimize2,
  RefreshCw,
  HardDrive,
  ShieldCheck,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import StatBadge from '../components/StatBadge.jsx';
import ArchitectureDiagram from '../components/ArchitectureDiagram.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const LandingPage = () => {
  const { user } = useAuth();

  // High quality sample demo images for live before/after hero preview
  const demoOriginal =
    'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=90';
  const demoProcessed =
    'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=40';

  return (
    <div className="min-h-screen bg-background text-charcoal flex flex-col">
      {/* Navigation Bar */}
      <header className="border-b border-surface-border bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold shadow-sm">
              <Layers className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="font-bold text-lg sm:text-xl tracking-tight text-charcoal truncate">PixelForge</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted">
            <a href="#features" className="hover:text-charcoal transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-charcoal transition-colors">
              How It Works
            </a>
            <Link to="/architecture" className="hover:text-charcoal transition-colors">
              Architecture
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 bg-charcoal hover:bg-charcoal-light text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-charcoal hover:text-accent transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3 sm:px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors whitespace-nowrap"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-10 sm:py-16 md:py-24 border-b border-surface-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
          {/* Left Column: Headline and CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono-tech uppercase tracking-widest font-semibold">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Cloud Image Workspace
            </div>

            <h1 className="text-[2.125rem] sm:text-[3.25rem] lg:text-[4.25rem] font-extrabold tracking-tight text-charcoal leading-[1.1]">
              Your images. <br />
              <span className="text-accent underline decoration-lavender decoration-4 underline-offset-8">
                Refined
              </span>{' '}
              in the cloud.
            </h1>

            <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              Professional-grade cloud image processing engineered for precision. Transform formats,
              downscale with exact aspect ratios, and optimize compression through high-throughput
              Sharp pipelines backed by Amazon S3 and MongoDB.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="w-full sm:w-[210px] px-6 py-3.5 bg-accent hover:bg-accent-hover text-white text-sm font-bold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Start Processing Free</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>

              <a
                href="#features"
                className="w-full sm:w-[210px] px-6 py-3.5 bg-surface border border-surface-border hover:border-muted text-charcoal text-sm font-semibold rounded-lg transition-colors flex items-center justify-center"
              >
                Explore Features
              </a>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6 text-xs text-muted font-mono-tech">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Presigned S3 URLs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Sharp 0.33 Engine
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> WebP / JPEG / PNG
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Studio Preview */}
          <div className="lg:col-span-6">
            <div className="bg-surface rounded-2xl border border-surface-border p-3 sm:p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-surface-border text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="font-mono-tech text-muted text-[11px] ml-2">
                    studio_workspace_preview.webp
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatBadge label="Quality" value="75%" variant="accent" />
                  <StatBadge label="Saved" value="-68.4%" variant="success" />
                </div>
              </div>

              {/* Live Interactive Before / After Slider */}
              <div className="h-56 sm:h-72 md:h-80 w-full overflow-hidden rounded-lg">
                <BeforeAfterSlider
                  beforeImage={demoOriginal}
                  afterImage={demoProcessed}
                  beforeLabel="Original (2.4 MB JPEG)"
                  afterLabel="Processed (760 KB WebP)"
                  className="h-full w-full"
                />
              </div>

              {/* Technical Metadata Footer */}
              <div className="mt-3 pt-3 border-t border-surface-border grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="bg-white p-2 rounded border border-surface-border">
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">Format</span>
                  <span className="text-xs font-bold text-charcoal font-mono-tech">WebP</span>
                </div>
                <div className="bg-white p-2 rounded border border-surface-border">
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">Resolution</span>
                  <span className="text-xs font-bold text-charcoal font-mono-tech">1920×1080</span>
                </div>
                <div className="bg-white p-2 rounded border border-surface-border">
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">Size</span>
                  <span className="text-xs font-bold text-charcoal font-mono-tech">760 KB</span>
                </div>
                <div className="bg-white p-2 rounded border border-surface-border">
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">Duration</span>
                  <span className="text-xs font-bold text-emerald-600 font-mono-tech">48 ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-12 sm:py-16 md:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-16">
            <span className="text-xs font-mono-tech uppercase tracking-widest text-accent font-semibold block mb-2">
              Capabilities
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-charcoal">
              Engineered for precision and speed.
            </h2>
            <p className="text-muted mt-2 text-base">
              PixelForge delivers professional digital darkroom capabilities in a clean, web-first
              cloud interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white border border-surface-border rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
                <Maximize2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Smart Resizing</h3>
              <p className="text-sm text-muted leading-relaxed">
                Custom width, height, aspect ratio preservation, and fit modes (cover, contain,
                inside) without quality degradation.
              </p>
            </div>

            <div className="p-6 bg-white border border-surface-border rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-lavender text-charcoal flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Format Conversion</h3>
              <p className="text-sm text-muted leading-relaxed">
                Effortlessly convert heavy PNGs or JPEGs to modern, lightweight WebP formats with
                optimal browser compatibility.
              </p>
            </div>

            <div className="p-6 bg-white border border-surface-border rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Minimize2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Intelligent Compression</h3>
              <p className="text-sm text-muted leading-relaxed">
                Configurable 10–100% quality range utilizing MozJPEG and quantization algorithms for
                maximum payload reduction.
              </p>
            </div>

            <div className="p-6 bg-white border border-surface-border rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <HardDrive className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Secure Cloud S3</h3>
              <p className="text-sm text-muted leading-relaxed">
                Direct-to-S3 presigned uploads and time-limited download URLs. Credentials never
                touch the client application.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-12 sm:py-16 md:py-20 bg-white border-y border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs font-mono-tech uppercase tracking-widest text-accent font-semibold block mb-2">
              End-to-End Pipeline
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-charcoal">
              How PixelForge Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <div className="space-y-3">
              <span className="text-2xl font-mono-tech font-extrabold text-accent">01</span>
              <h4 className="text-base font-bold text-charcoal">Upload Direct to S3</h4>
              <p className="text-sm text-muted">
                Drop your image. The Express API issues a secure presigned URL, allowing browser
                direct streaming to Amazon S3.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-2xl font-mono-tech font-extrabold text-accent">02</span>
              <h4 className="text-base font-bold text-charcoal">Tune Parameters</h4>
              <p className="text-sm text-muted">
                Adjust width, height, target format (JPEG, PNG, WebP), and fine-tune compression
                quality with immediate metric previews.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-2xl font-mono-tech font-extrabold text-accent">03</span>
              <h4 className="text-base font-bold text-charcoal">Cloud Sharp Processing</h4>
              <p className="text-sm text-muted">
                Node.js backend streams original from S3, processes through the native Sharp engine,
                and stores the optimized result in S3.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-2xl font-mono-tech font-extrabold text-accent">04</span>
              <h4 className="text-base font-bold text-charcoal">Compare & Download</h4>
              <p className="text-sm text-muted">
                Inspect before-and-after fidelity, verify compression percentage, and download via a
                secure, signed URL.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="stack" className="py-20 bg-background border-t border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-mono-tech uppercase tracking-widest text-accent font-semibold block">
                Cloud Architecture
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-charcoal">
                Engineered for High-Throughput Cloud Storage
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                As detailed in our project documentation, PixelForge integrates client-side direct S3 presigned streaming, in-memory Sharp libvips image transformations, and indexed MongoDB persistence.
              </p>
            </div>
            <Link
              to="/architecture"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-charcoal hover:bg-charcoal-light text-white text-xs font-bold rounded-lg shadow-sm transition-colors self-start md:self-auto"
            >
              <span>View Full Architecture Spec</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Embedded Architecture Diagram from README */}
          <ArchitectureDiagram />
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-10 bg-white border-t border-surface-border text-xs text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-bold text-charcoal">PixelForge</span>
            <span>&copy; {new Date().getFullYear()} Cloud Computing Project. All rights reserved.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-6 font-mono-tech">
            <span>Node.js + Express</span>
            <span>MongoDB + Mongoose</span>
            <span>Amazon S3</span>
            <span>Sharp 0.33</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

