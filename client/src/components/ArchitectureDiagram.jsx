import React, { useState } from 'react';
import {
  Monitor,
  Server,
  HardDrive,
  Database,
  Cpu,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Cloud,
} from 'lucide-react';

export const ArchitectureDiagram = () => {
  const [activeStep, setActiveStep] = useState(null);

  const steps = [
    {
      num: 1,
      from: 'Client',
      to: 'API',
      action: 'Request Presigned URL',
      desc: 'Client sends image filename, format, and size to the Express API to request an authorized S3 upload ticket.',
    },
    {
      num: 2,
      from: 'API',
      to: 'Amazon S3',
      action: 'Generate Signed v4 URL',
      desc: 'API uses AWS SDK v3 to calculate HMAC-SHA256 signatures, returning a 300-second presigned PUT URL without exposing secrets.',
    },
    {
      num: 3,
      from: 'Client',
      to: 'Amazon S3',
      action: 'Direct Binary Upload',
      desc: 'Browser streams the raw image bytes directly into S3. The backend server does not proxy the upload, avoiding memory bottlenecks.',
    },
    {
      num: 4,
      from: 'Client',
      to: 'API',
      action: 'Confirm Upload',
      desc: 'Upon successful S3 upload, client notifies backend to verify dimensions and finalize state.',
    },
    {
      num: 5,
      from: 'API',
      to: 'MongoDB',
      action: 'Save Metadata',
      desc: 'API writes the original image metadata (key, size, dimensions, format) to the MongoDB images collection.',
    },
    {
      num: 6,
      from: 'Client',
      to: 'API',
      action: 'Trigger Processing',
      desc: 'User configures resize dimensions, aspect ratio, output format (JPEG/PNG/WebP), and compression quality slider in the studio.',
    },
    {
      num: 7,
      from: 'API',
      to: 'Amazon S3',
      action: 'Fetch Original Buffer',
      desc: 'Backend streams original image bytes from the private S3 bucket into an in-memory buffer.',
    },
    {
      num: 8,
      from: 'API',
      to: 'Sharp',
      action: 'Sharp libvips Pipeline',
      desc: 'High-speed C++ libvips transforms the buffer: resizes with exact fit, converts format, and applies MozJPEG/WebP quantization.',
    },
    {
      num: 9,
      from: 'Sharp',
      to: 'Amazon S3',
      action: 'Upload Processed Buffer',
      desc: 'Optimized buffer is streamed directly into S3 at users/{userId}/processed/{imageId}/{filename}.',
    },
    {
      num: 10,
      from: 'API',
      to: 'MongoDB',
      action: 'Store Processed Stats',
      desc: 'Saves output dimensions, size, duration (ms), and calculated compression percentage (-45.2%) in MongoDB.',
    },
    {
      num: 11,
      from: 'Client',
      to: 'Amazon S3',
      action: 'Download via Presigned URL',
      desc: 'Client receives time-limited signed GET URL with attachment header for instant, secure high-speed download directly from S3.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Visual System Nodes Layout */}
      <div className="bg-surface rounded-2xl border border-surface-border p-6 shadow-card">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
            <span className="font-mono-tech text-xs uppercase tracking-wider font-bold text-charcoal">
              System Architecture & Data Flow Diagram (from README.md)
            </span>
          </div>
          <span className="text-[11px] font-mono-tech text-muted">
            Click any step below to trace flow
          </span>
        </div>

        {/* 5 Core System Components Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {/* Node 1: Client */}
          <div
            className={`p-4 rounded-xl border transition-all text-center flex flex-col items-center justify-between min-h-[140px] ${
              activeStep && [1, 3, 4, 6, 11].includes(activeStep)
                ? 'bg-accent/10 border-accent shadow-md scale-105'
                : 'bg-white border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-charcoal border border-surface-border">
              <Monitor className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-charcoal">React Client</h4>
              <p className="text-[10px] font-mono-tech text-muted">Vite + Tailwind</p>
            </div>
            <span className="text-[9px] font-mono-tech px-2 py-0.5 rounded bg-surface text-charcoal border border-surface-border">
              Port 5173
            </span>
          </div>

          {/* Node 2: Express Backend */}
          <div
            className={`p-4 rounded-xl border transition-all text-center flex flex-col items-center justify-between min-h-[140px] ${
              activeStep && [1, 2, 4, 5, 6, 7, 8, 10].includes(activeStep)
                ? 'bg-accent/10 border-accent shadow-md scale-105'
                : 'bg-white border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-charcoal border border-surface-border">
              <Server className="w-5 h-5 text-charcoal" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-charcoal">Express REST API</h4>
              <p className="text-[10px] font-mono-tech text-muted">Node.js + JWT</p>
            </div>
            <span className="text-[9px] font-mono-tech px-2 py-0.5 rounded bg-surface text-charcoal border border-surface-border">
              Port 5000
            </span>
          </div>

          {/* Node 3: Sharp Processing Engine */}
          <div
            className={`p-4 rounded-xl border transition-all text-center flex flex-col items-center justify-between min-h-[140px] ${
              activeStep && [8, 9].includes(activeStep)
                ? 'bg-accent/10 border-accent shadow-md scale-105'
                : 'bg-white border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-charcoal border border-surface-border">
              <Cpu className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-charcoal">Sharp 0.33 Engine</h4>
              <p className="text-[10px] font-mono-tech text-muted">Libvips Pipeline</p>
            </div>
            <span className="text-[9px] font-mono-tech px-2 py-0.5 rounded bg-surface text-charcoal border border-surface-border">
              In-Memory Buffer
            </span>
          </div>

          {/* Node 4: Amazon S3 */}
          <div
            className={`p-4 rounded-xl border transition-all text-center flex flex-col items-center justify-between min-h-[140px] ${
              activeStep && [2, 3, 7, 9, 11].includes(activeStep)
                ? 'bg-accent/10 border-accent shadow-md scale-105'
                : 'bg-white border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-charcoal border border-surface-border">
              <Cloud className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-charcoal">Amazon S3</h4>
              <p className="text-[10px] font-mono-tech text-muted">Cloud Object Store</p>
            </div>
            <span className="text-[9px] font-mono-tech px-2 py-0.5 rounded bg-surface text-charcoal border border-surface-border">
              project-o7
            </span>
          </div>

          {/* Node 5: MongoDB */}
          <div
            className={`p-4 rounded-xl border transition-all text-center flex flex-col items-center justify-between min-h-[140px] ${
              activeStep && [5, 10].includes(activeStep)
                ? 'bg-accent/10 border-accent shadow-md scale-105'
                : 'bg-white border-surface-border'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-charcoal border border-surface-border">
              <Database className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-charcoal">MongoDB Cloud</h4>
              <p className="text-[10px] font-mono-tech text-muted">Mongoose ODM</p>
            </div>
            <span className="text-[9px] font-mono-tech px-2 py-0.5 rounded bg-surface text-charcoal border border-surface-border">
              Atlas Database
            </span>
          </div>
        </div>
      </div>

      {/* 11-Step Interactive Data Flow Pipeline */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div>
            <h3 className="text-base font-bold text-charcoal">
              Sequential Data Flow Breakdown
            </h3>
            <p className="text-xs text-muted">
              Complete end-to-end execution path from user request to S3 storage & download.
            </p>
          </div>
          {activeStep && (
            <button
              onClick={() => setActiveStep(null)}
              className="text-xs text-accent font-semibold hover:underline"
            >
              Reset Highlights
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {steps.map((s) => (
            <div
              key={s.num}
              onClick={() => setActiveStep(activeStep === s.num ? null : s.num)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                activeStep === s.num
                  ? 'border-accent bg-accent/5 ring-1 ring-accent'
                  : 'border-surface-border bg-surface/40 hover:bg-surface hover:border-charcoal'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-charcoal text-white font-mono-tech text-xs font-bold flex items-center justify-center">
                    {s.num < 10 ? `0${s.num}` : s.num}
                  </span>
                  <span className="text-xs font-bold text-charcoal">{s.action}</span>
                </div>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-white border border-surface-border text-muted">
                  {s.from} → {s.to}
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed pl-8">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
