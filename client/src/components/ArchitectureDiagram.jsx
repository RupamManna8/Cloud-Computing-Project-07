import React, { useState } from 'react';
import {
  Monitor,
  Server,
  Cloud,
  Database,
  Cpu,
  ArrowRight,
  ArrowDown,
  Layers,
  ShieldCheck,
  Zap,
  HardDrive,
  CheckCircle2,
} from 'lucide-react';

export const ArchitectureDiagram = () => {
  const [selectedTier, setSelectedTier] = useState('all');

  const tiers = [
    { id: 'all', label: 'Complete System HLD' },
    { id: 'client', label: '1. Presentation Tier' },
    { id: 'app', label: '2. Application Tier' },
    { id: 'data', label: '3. Data & Cloud Tier' },
  ];

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-surface-border">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
          <span className="font-mono-tech text-xs uppercase tracking-wider font-bold text-charcoal">
            High Level Design (HLD) — 3-Tier Architecture
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-surface border border-surface-border rounded-lg p-1">
          {tiers.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTier(t.id)}
              className={`px-3 py-1 rounded text-xs font-mono-tech transition-colors ${
                selectedTier === t.id
                  ? 'bg-charcoal text-white font-semibold shadow-sm'
                  : 'text-muted hover:text-charcoal'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Tier HLD Diagram Container */}
      <div className="space-y-4">
        {/* TIER 1: Presentation Tier */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            selectedTier === 'all' || selectedTier === 'client'
              ? 'bg-white border-surface-border shadow-card'
              : 'opacity-40 bg-surface/50 border-transparent'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center font-bold">
                <Monitor className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-charcoal">
                  Tier 1 — Presentation Layer (Client Application)
                </h4>
                <p className="text-[11px] text-muted">
                  User interface, state management, and direct cloud streaming in React 18 & Vite
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-tech bg-surface border border-surface-border text-muted">
              Browser Runtime
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <span className="text-[10px] font-mono-tech text-accent uppercase font-bold block mb-1">
                Studio Workspace
              </span>
              <p className="text-xs font-semibold text-charcoal">Processing Studio & Controls</p>
              <p className="text-[11px] text-muted mt-0.5">
                Aspect ratio locks, fit modes, format switcher, and live quality slider.
              </p>
            </div>

            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <span className="text-[10px] font-mono-tech text-accent uppercase font-bold block mb-1">
                Direct Cloud Uploader
              </span>
              <p className="text-xs font-semibold text-charcoal">Presigned S3 Direct Upload</p>
              <p className="text-[11px] text-muted mt-0.5">
                Drag-and-drop zone streaming raw bytes directly to S3 via PUT URL.
              </p>
            </div>

            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <span className="text-[10px] font-mono-tech text-accent uppercase font-bold block mb-1">
                Comparison Canvas
              </span>
              <p className="text-xs font-semibold text-charcoal">Interactive Before/After Slider</p>
              <p className="text-[11px] text-muted mt-0.5">
                Side-by-side visual comparison, compression metrics & instant download.
              </p>
            </div>
          </div>
        </div>

        {/* Transition Arrows */}
        <div className="flex justify-around text-muted text-xs font-mono-tech py-1">
          <div className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-surface-border shadow-xs">
            <ArrowDown className="w-3.5 h-3.5 text-accent" />
            <span>HTTPS REST Calls / Presign Requests</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-surface-border shadow-xs">
            <ArrowDown className="w-3.5 h-3.5 text-emerald-600" />
            <span>Direct S3 Upload & Download Streams</span>
          </div>
        </div>

        {/* TIER 2: Application / Compute Tier */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            selectedTier === 'all' || selectedTier === 'app'
              ? 'bg-white border-surface-border shadow-card'
              : 'opacity-40 bg-surface/50 border-transparent'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-charcoal text-white flex items-center justify-center font-bold">
                <Server className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-charcoal">
                  Tier 2 — Application Layer (Compute & Business Logic)
                </h4>
                <p className="text-[11px] text-muted">
                  REST API gateway, JWT security, presigning service, and native Sharp engine
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-tech bg-surface border border-surface-border text-muted">
              Node.js v22 Express API
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <span className="text-[10px] font-mono-tech text-charcoal font-bold uppercase block mb-1">
                API Gateway & Auth
              </span>
              <p className="text-xs font-semibold text-charcoal">Express Routes & Middleware</p>
              <p className="text-[11px] text-muted mt-0.5">
                HTTP-only JWT cookies, user isolation, ownership checks, and validation.
              </p>
            </div>

            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <span className="text-[10px] font-mono-tech text-charcoal font-bold uppercase block mb-1">
                S3 Security Service
              </span>
              <p className="text-xs font-semibold text-charcoal">AWS SDK v3 Presigner</p>
              <p className="text-[11px] text-muted mt-0.5">
                Calculates HMAC-SHA256 signed URLs (300s TTL) for private S3 objects.
              </p>
            </div>

            <div className="p-3 bg-surface rounded-xl border border-surface-border border-accent/30 bg-accent/5">
              <span className="text-[10px] font-mono-tech text-accent uppercase font-bold block mb-1">
                Processing Worker
              </span>
              <p className="text-xs font-semibold text-charcoal">Sharp 0.33 Libvips</p>
              <p className="text-[11px] text-muted mt-0.5">
                C++ in-memory pipeline: MozJPEG, WebP quantization, and resize transforms.
              </p>
            </div>
          </div>
        </div>

        {/* Transition Arrows */}
        <div className="flex justify-around text-muted text-xs font-mono-tech py-1">
          <div className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-surface-border shadow-xs">
            <ArrowDown className="w-3.5 h-3.5 text-accent" />
            <span>Mongoose ODM TCP Pool</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-surface-border shadow-xs">
            <ArrowDown className="w-3.5 h-3.5 text-emerald-600" />
            <span>AWS S3 Object Get & Put Commands</span>
          </div>
        </div>

        {/* TIER 3: Data & Cloud Storage Tier */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            selectedTier === 'all' || selectedTier === 'data'
              ? 'bg-white border-surface-border shadow-card'
              : 'opacity-40 bg-surface/50 border-transparent'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-charcoal">
                  Tier 3 — Data & Storage Layer (Persistence)
                </h4>
                <p className="text-[11px] text-muted">
                  High-durability cloud object storage and managed NoSQL document persistence
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-tech bg-surface border border-surface-border text-muted">
              AWS S3 + MongoDB Atlas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono-tech text-emerald-700 uppercase font-bold">
                  Cloud Object Store
                </span>
                <span className="text-[10px] font-mono-tech text-muted">Private Bucket</span>
              </div>
              <p className="text-xs font-semibold text-charcoal">Amazon S3 (project-o7)</p>
              <p className="text-[11px] text-muted mt-0.5">
                Stores original uploads and optimized processed files under isolated user hierarchies:
              </p>
              <div className="mt-2 text-[10px] font-mono-tech bg-white p-2 rounded border border-surface-border text-muted space-y-0.5">
                <div>• users/&#123;userId&#125;/originals/&#123;imageId&#125;/...</div>
                <div>• users/&#123;userId&#125;/processed/&#123;imageId&#125;/...</div>
              </div>
            </div>

            <div className="p-3 bg-surface rounded-xl border border-surface-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono-tech text-emerald-700 uppercase font-bold">
                  NoSQL Document Store
                </span>
                <span className="text-[10px] font-mono-tech text-muted">MongoDB Atlas</span>
              </div>
              <p className="text-xs font-semibold text-charcoal">MongoDB (Cloud-Project)</p>
              <p className="text-[11px] text-muted mt-0.5">
                Stores authenticated users, image metadata, dimensions, and compression statistics:
              </p>
              <div className="mt-2 text-[10px] font-mono-tech bg-white p-2 rounded border border-surface-border text-muted space-y-0.5">
                <div>• User Collection: Credentials, bcrypt hashes, timestamps</div>
                <div>• Image & ProcessedImage: Dimensions, formats, compression %</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
