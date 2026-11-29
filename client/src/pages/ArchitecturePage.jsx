import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  Database,
  Cpu,
  Server,
  Monitor,
  Cloud,
  FileCheck,
  Zap,
  ArrowUpRight,
} from 'lucide-react';
import ArchitectureDiagram from '../components/ArchitectureDiagram.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const ArchitecturePage = () => {
  const { user } = useAuth();
  const [activePipeline, setActivePipeline] = useState('upload');

  const pipelines = [
    {
      id: 'upload',
      title: 'Pipeline 1: Secure Direct-to-Cloud Upload',
      summary:
        'Client streams raw image bytes directly into Amazon S3 using a time-limited presigned PUT URL. The backend server is never bottlenecked by heavy binary payloads.',
      steps: [
        'Client requests an upload ticket from the Express API with file metadata (name, format, size).',
        'Express API validates file limits (JPEG/PNG/WebP ≤ 20MB) and generates an AWS S3 presigned PUT URL (300s TTL).',
        'Browser uploads the image binary directly to Amazon S3 via HTTP PUT.',
        'Client notifies API of completion; Sharp inspects dimensions and saves the Image document in MongoDB.',
      ],
    },
    {
      id: 'process',
      title: 'Pipeline 2: In-Memory Cloud Image Transformation',
      summary:
        'Sharp processing worker performs in-memory image resizing, format conversion, and quantization directly in RAM without writing temporary files to disk.',
      steps: [
        'User configures width, height, aspect ratio lock, format (WebP/PNG/JPEG), and quality slider in Studio.',
        'Express backend retrieves original image buffer from Amazon S3 into memory.',
        'Sharp libvips C++ pipeline executes transforms (resize with chosen fit mode, WebP/MozJPEG compression).',
        'Optimized buffer is uploaded to S3, and ProcessedImage stats (duration, compression %) are stored in MongoDB.',
      ],
    },
    {
      id: 'download',
      title: 'Pipeline 3: Authenticated Retrieval & Presigned Download',
      summary:
        'Time-limited signed GET URLs with response-content-disposition ensure users can download their images directly from S3 at maximum bandwidth.',
      steps: [
        'User clicks download on either original or processed image.',
        'API verifies JWT session and resource ownership.',
        'API generates a signed S3 GET URL with attachment filename headers.',
        'Browser triggers direct download from Amazon S3 edge storage.',
      ],
    },
  ];

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-surface-border">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono-tech uppercase tracking-widest font-semibold">
            High Level Design (HLD)
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-charcoal">
            System Architecture & Engineering Specification
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            High-level structural breakdown of <strong>PixelForge</strong>: a 3-tier cloud image upload and processing platform integrating React, Node.js/Express, Sharp, MongoDB Atlas, and Amazon S3.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={user ? '/dashboard' : '/register'}
            className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2"
          >
            <span>{user ? 'Open Dashboard' : 'Launch Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 1. 3-Tier High Level Architecture Diagram */}
      <div className="space-y-3">
        <div>
          <h3 className="text-xl font-bold text-charcoal">1. Three-Tier System Architecture</h3>
          <p className="text-xs text-muted">
            Logical tier division showing presentation, compute/processing, and persistence layers.
          </p>
        </div>

        <ArchitectureDiagram />
      </div>

      {/* 2. Core High Level Workflows (Pipelines) */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-charcoal">2. Core Architectural Pipelines</h3>
          <p className="text-xs text-muted">
            Detailed breakdown of the three primary data flow lifecycles within the system.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-card space-y-6">
          {/* Pipeline Switcher Tabs */}
          <div className="flex flex-wrap gap-2 pb-4 border-b border-surface-border">
            {pipelines.map((p) => (
              <button
                key={p.id}
                onClick={() => setActivePipeline(p.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activePipeline === p.id
                    ? 'bg-charcoal text-white shadow-sm'
                    : 'bg-surface text-charcoal hover:bg-surface-border'
                }`}
              >
                {p.title.split(':')[0]}
              </button>
            ))}
          </div>

          {/* Active Pipeline Card */}
          {(() => {
            const current = pipelines.find((p) => p.id === activePipeline);
            return (
              <div className="space-y-4">
                <div>
                  <h4 className="text-base font-bold text-charcoal">{current.title}</h4>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{current.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
                  {current.steps.map((st, i) => (
                    <div
                      key={i}
                      className="p-4 bg-surface rounded-xl border border-surface-border space-y-2 relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="w-6 h-6 rounded-full bg-accent text-white font-mono-tech text-xs font-bold flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="text-[10px] font-mono-tech text-muted uppercase">
                          Step 0{i + 1}
                        </span>
                      </div>
                      <p className="text-xs text-charcoal leading-relaxed">{st}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* 3. Technology Stack Reference */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-charcoal">3. Technology Stack Mapping</h3>
          <p className="text-xs text-muted">
            High-level distribution of responsibilities across technology domains.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
            <span className="text-[10px] font-mono-tech text-accent uppercase font-bold">
              Presentation
            </span>
            <h4 className="text-sm font-bold text-charcoal">React 18 + Vite</h4>
            <p className="text-xs text-muted leading-relaxed">
              Tailwind CSS, Lucide icons, Framer Motion, and responsive Studio Canvas.
            </p>
          </div>

          <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
            <span className="text-[10px] font-mono-tech text-accent uppercase font-bold">
              API & Gateway
            </span>
            <h4 className="text-sm font-bold text-charcoal">Express.js (Node 22)</h4>
            <p className="text-xs text-muted leading-relaxed">
              JWT authentication, secure cookies, S3 presigning service, and input validation.
            </p>
          </div>

          <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
            <span className="text-[10px] font-mono-tech text-accent uppercase font-bold">
              Image Processing
            </span>
            <h4 className="text-sm font-bold text-charcoal">Sharp 0.33 Engine</h4>
            <p className="text-xs text-muted leading-relaxed">
              C++ libvips bindings executing in-memory resize, MozJPEG, and WebP compression.
            </p>
          </div>

          <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
            <span className="text-[10px] font-mono-tech text-accent uppercase font-bold">
              Cloud Persistence
            </span>
            <h4 className="text-sm font-bold text-charcoal">AWS S3 + MongoDB</h4>
            <p className="text-xs text-muted leading-relaxed">
              Private S3 bucket (project-o7) for objects, and MongoDB Atlas for indexed metadata.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchitecturePage;
