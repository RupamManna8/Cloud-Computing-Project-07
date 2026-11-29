import React from 'react';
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
  Code,
  Lock,
  ExternalLink,
  Cloud,
} from 'lucide-react';
import ArchitectureDiagram from '../components/ArchitectureDiagram.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const ArchitecturePage = () => {
  const { user } = useAuth();

  const techStack = [
    {
      domain: 'Frontend Application',
      technology: 'React 18 + Vite',
      description: 'Single Page Application written in ES6+ JavaScript, optimized with Vite bundler.',
    },
    {
      domain: 'Styling & Design System',
      technology: 'Tailwind CSS',
      description: 'Editorial photography darkroom aesthetic (#F7F6F2, #20211F, #FF6B35).',
    },
    {
      domain: 'UI Icons',
      technology: 'Lucide React',
      description: 'Lightweight, consistent SVG icons throughout all workspace controls.',
    },
    {
      domain: 'Backend Runtime & API',
      technology: 'Node.js (v22) + Express.js',
      description: 'High-throughput REST API utilizing ES Modules, Helmet security, and CORS.',
    },
    {
      domain: 'Image Processing Engine',
      technology: 'Sharp 0.33',
      description: 'Libvips C++ bindings executing in-memory resize, WebP/JPEG quantization.',
    },
    {
      domain: 'Database (NoSQL Store)',
      technology: 'MongoDB + Mongoose 8',
      description: 'Document database indexing user credentials, original images, and variants.',
    },
    {
      domain: 'Cloud Object Storage',
      technology: 'Amazon Web Services (S3)',
      description: 'Private bucket with v4 HMAC-SHA256 presigned upload and download URLs.',
    },
    {
      domain: 'Authentication & Security',
      technology: 'JWT + bcryptjs',
      description: 'Password hashing with 10 salt rounds and secure HTTP-only cookies.',
    },
  ];

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-12">
      {/* Top Banner / Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-surface-border">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono-tech uppercase tracking-widest font-semibold">
            System Architecture & Engineering Specification
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-charcoal">
            Cloud Object Storage & Image Processing Architecture
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            As documented in <code className="px-1.5 py-0.5 bg-surface border border-surface-border rounded font-mono-tech text-charcoal">README.md</code>, PixelForge demonstrates real cloud object storage via Amazon S3, client-side presigned URL streaming, server-side in-memory Sharp processing pipelines, and NoSQL metadata indexing using MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={user ? '/dashboard' : '/register'}
            className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2"
          >
            <span>{user ? 'Open Dashboard' : 'Try Live Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 1. Interactive Architecture Flowchart */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-charcoal">1. High-Level Data Flow</h3>
          <p className="text-xs text-muted mt-0.5">
            End-to-end data flow spanning browser client, Express backend, Sharp engine, Amazon S3, and MongoDB.
          </p>
        </div>

        <ArchitectureDiagram />
      </div>

      {/* 2. Technology Stack Matrix Table */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-charcoal">2. Technology Stack Matrix</h3>
          <p className="text-xs text-muted mt-0.5">
            Complete architectural mapping of libraries, runtimes, and cloud services.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-card">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border bg-surface text-[11px] font-mono-tech uppercase text-muted">
                <th className="py-3.5 px-6">Domain</th>
                <th className="py-3.5 px-6">Technology</th>
                <th className="py-3.5 px-6">Role & Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-xs">
              {techStack.map((item, idx) => (
                <tr key={idx} className="hover:bg-surface/50 transition-colors">
                  <td className="py-3.5 px-6 font-semibold text-charcoal">
                    {item.domain}
                  </td>
                  <td className="py-3.5 px-6 font-mono-tech text-accent font-bold">
                    {item.technology}
                  </td>
                  <td className="py-3.5 px-6 text-muted leading-relaxed">
                    {item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Deep Dive Architectural Pillars */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-charcoal">3. Deep Dive Engineering Pillars</h3>
          <p className="text-xs text-muted mt-0.5">
            Key cloud architectural decisions that ensure security, scalability, and performance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1: Presigned Streaming */}
          <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-card space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-charcoal">
              Direct-to-S3 Presigned Streaming
            </h4>
            <p className="text-xs text-muted leading-relaxed">
              Files are streamed directly from the browser to Amazon S3 via time-limited (300s TTL) presigned PUT URLs generated using AWS SDK v3. Secret credentials never leave the backend, and heavy file streams bypass the API server entirely.
            </p>
            <div className="pt-2 font-mono-tech text-[10px] text-muted space-y-1">
              <div><code>users/&#123;id&#125;/originals/&#123;imageId&#125;/&#123;file&#125;</code></div>
              <div><code>users/&#123;id&#125;/processed/&#123;imageId&#125;/&#123;file&#125;</code></div>
            </div>
          </div>

          {/* Pillar 2: Sharp In-Memory Pipeline */}
          <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-card space-y-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-charcoal">
              High-Speed Sharp Libvips Engine
            </h4>
            <p className="text-xs text-muted leading-relaxed">
              When processing is requested, the original image buffer is retrieved from S3 and passed through native C++ libvips. Sharp executes resizing, aspect ratio locks, format conversion, and quantization entirely in RAM before streaming the result back to S3.
            </p>
            <div className="pt-2 font-mono-tech text-[10px] text-muted">
              <div>Formula: <code className="text-accent">((Original - Processed) / Original) * 100</code></div>
            </div>
          </div>

          {/* Pillar 3: MongoDB Document Modeling */}
          <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-card space-y-3">
            <div className="w-10 h-10 rounded-lg bg-surface text-charcoal flex items-center justify-center border border-surface-border">
              <Database className="w-5 h-5 text-emerald-600" />
            </div>
            <h4 className="text-base font-bold text-charcoal">
              NoSQL Mongoose Schema Design
            </h4>
            <p className="text-xs text-muted leading-relaxed">
              Metadata is structured into three collections: <strong>users</strong>, <strong>images</strong>, and <strong>processedimages</strong> with compound indexing on <code>&#123; userId: 1, createdAt: -1 &#125;</code>. Deleting an image executes cascading removal of all S3 objects and variant records.
            </p>
            <div className="pt-2 font-mono-tech text-[10px] text-muted">
              <div>Cascading S3 object & record purge enabled</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchitecturePage;
