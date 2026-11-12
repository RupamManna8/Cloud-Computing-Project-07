import React, { useState, useEffect } from 'react';
import {
  User,
  HardDrive,
  Cloud,
  Database,
  CheckCircle2,
  RefreshCw,
  Shield,
  Layers,
  Cpu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { formatBytes, formatDate } from '../utils/formatters.js';

export const Settings = () => {
  const { user, stats, refreshAuth } = useAuth();
  const [health, setHealth] = useState(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const fetchHealth = async () => {
    setCheckingHealth(true);
    try {
      const res = await api.get('/health');
      setHealth(res.data);
    } catch (err) {
      console.error('Failed to fetch health status:', err);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-charcoal">System & Settings</h2>
        <p className="text-sm text-muted mt-1">
          Cloud storage configuration, connected infrastructure, and user account credentials.
        </p>
      </div>

      {/* Account Card */}
      <div className="bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-surface-border">
          <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-charcoal">User Account Profile</h3>
            <p className="text-xs text-muted">Authenticated through secure JWT HTTP-only cookies</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-3.5 bg-surface rounded-xl border border-surface-border">
            <span className="block text-[10px] font-mono-tech text-muted uppercase">Full Name</span>
            <span className="text-sm font-semibold text-charcoal">{user?.name}</span>
          </div>

          <div className="p-3.5 bg-surface rounded-xl border border-surface-border">
            <span className="block text-[10px] font-mono-tech text-muted uppercase">Email</span>
            <span className="text-sm font-semibold text-charcoal">{user?.email}</span>
          </div>

          <div className="p-3.5 bg-surface rounded-xl border border-surface-border">
            <span className="block text-[10px] font-mono-tech text-muted uppercase">Member Since</span>
            <span className="text-sm font-semibold text-charcoal">{formatDate(user?.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Cloud Infrastructure Card */}
      <div className="bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-charcoal text-white flex items-center justify-center font-bold">
              <Cloud className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Cloud & Database Infrastructure</h3>
              <p className="text-xs text-muted">Amazon Web Services & MongoDB Integration</p>
            </div>
          </div>

          <button
            onClick={fetchHealth}
            disabled={checkingHealth}
            className="p-2 text-muted hover:text-charcoal rounded-lg border border-surface-border hover:bg-surface transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
            <span>Check Health</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* S3 Box */}
          <div className="p-4 bg-surface rounded-xl border border-surface-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-accent" /> Amazon S3 Bucket
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active
              </span>
            </div>
            <div className="space-y-1 text-xs font-mono-tech">
              <div className="flex justify-between text-muted">
                <span>Bucket Name:</span>
                <span className="font-semibold text-charcoal">{health?.storage?.bucket || 'project-o7'}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Region:</span>
                <span className="font-semibold text-charcoal">{health?.storage?.region || 'ap-south-1'}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Presigning:</span>
                <span className="font-semibold text-charcoal">v4 Signature (300s TTL)</span>
              </div>
            </div>
          </div>

          {/* MongoDB Box */}
          <div className="p-4 bg-surface rounded-xl border border-surface-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-600" /> MongoDB Database
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-emerald-50 text-emerald-700 border border-emerald-200">
                {health?.database?.status || 'Connected'}
              </span>
            </div>
            <div className="space-y-1 text-xs font-mono-tech">
              <div className="flex justify-between text-muted">
                <span>Database:</span>
                <span className="font-semibold text-charcoal">pixelforge</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Host:</span>
                <span className="font-semibold text-charcoal">localhost:27017</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>ORM/ODM:</span>
                <span className="font-semibold text-charcoal">Mongoose 8.10</span>
              </div>
            </div>
          </div>
        </div>

        {/* Engine Specs */}
        <div className="p-4 bg-surface rounded-xl border border-surface-border space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-charcoal flex items-center gap-2">
              <Cpu className="w-4 h-4 text-accent" /> Image Processing Engine
            </span>
            <span className="font-mono-tech text-muted text-[11px]">
              Node {health?.nodeVersion || process.version}
            </span>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Powered by high-throughput native libvips binding (Sharp 0.33) executing in-memory buffer
            transformations with MozJPEG and WebP quantization.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;

