import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  SlidersHorizontal,
  Images,
  HardDrive,
  ArrowUpRight,
  Sparkles,
  Clock,
  Layers,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchImages } from '../services/imageService.js';
import { formatBytes, formatDate } from '../utils/formatters.js';
import StatBadge from '../components/StatBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';

export const Dashboard = () => {
  const { user, stats } = useAuth();
  const [recentImages, setRecentImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imagesError, setImagesError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setImagesError('');
      try {
        const data = await fetchImages();
        setRecentImages(data.slice(0, 6)); // Top 6 recent images
      } catch (err) {
        console.error('Failed to load dashboard images:', err);
        setImagesError('Unable to load recent uploads.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [retryCount]);

  return (
    <div className="space-y-8">
      {/* Welcome Heading Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">
            Welcome back, {user?.name || 'Creator'}
          </h2>
          <p className="text-sm text-muted mt-1">
            Your high-performance cloud processing studio is ready.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <Link
            to="/upload"
            className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 sm:w-auto"
          >
            <UploadCloud className="w-4 h-4 stroke-[2.5]" />
            <span>Upload Image</span>
          </Link>

          <Link
            to="/studio"
            className="px-4 py-2.5 bg-white border border-surface-border hover:border-charcoal text-charcoal text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 sm:w-auto"
          >
            <SlidersHorizontal className="w-4 h-4 text-accent" />
            <span>Open Studio</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-mono-tech uppercase tracking-wider">Originals</span>
            <Images className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal font-mono-tech">
            {stats?.imageCount || recentImages.length}
          </div>
          <p className="text-[11px] text-muted">Stored in S3 originals bucket</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-mono-tech uppercase tracking-wider">Processed</span>
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal font-mono-tech">
            {stats?.processedCount || 0}
          </div>
          <p className="text-[11px] text-muted">Optimized variations generated</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-mono-tech uppercase tracking-wider">Storage Used</span>
            <HardDrive className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal font-mono-tech">
            {formatBytes(stats?.totalStorageBytes || 0)}
          </div>
          <p className="text-[11px] text-muted">Originals + Processed variants</p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-surface-border shadow-card space-y-2">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-mono-tech uppercase tracking-wider">Engine State</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="text-sm font-bold text-charcoal mt-1">Sharp 0.33 + AWS S3</div>
          <p className="text-[11px] text-muted font-mono-tech">MongoDB 27017 Active</p>
        </div>
      </div>

      {/* Quick Upload Drop Area Callout */}
      <div
        onClick={() => navigate('/upload')}
        className="p-5 sm:p-8 border-2 border-dashed border-surface-border hover:border-accent rounded-2xl bg-white hover:bg-surface/60 transition-all cursor-pointer flex flex-col items-center justify-center text-center group"
      >
        <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
          <UploadCloud className="w-6 h-6 stroke-[2]" />
        </div>
        <h3 className="text-base font-bold text-charcoal mb-1">
          Drop an image here or click to upload
        </h3>
        <p className="text-xs text-muted max-w-sm mb-3">
          Direct cloud upload with automated presigned S3 URLs. Supported formats: JPEG, PNG, WebP
          (up to 20MB).
        </p>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-surface border border-surface-border text-muted">
            Direct S3 PUT
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-surface border border-surface-border text-muted">
            Auto Metadata
          </span>
        </div>
      </div>

      {/* Recent Images Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-charcoal">Recent Uploads</h3>
            <span className="text-xs font-mono-tech text-muted px-2 py-0.5 bg-surface border border-surface-border rounded">
              {recentImages.length} items
            </span>
          </div>

          {recentImages.length > 0 && (
            <Link
              to="/history"
              className="text-xs font-semibold text-accent hover:underline flex items-center gap-1"
            >
              <span>View All Images</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 bg-surface animate-pulse rounded-xl border border-surface-border"
              />
            ))}
          </div>
        ) : imagesError ? (
          <div className="py-12 text-center space-y-3" role="alert">
            <AlertCircle className="w-8 h-8 mx-auto text-red-600" />
            <p className="text-sm text-red-700">{imagesError}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="px-4 py-2 bg-white border border-surface-border text-charcoal text-xs font-semibold rounded-lg hover:border-charcoal transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : recentImages.length === 0 ? (
          <EmptyState
            title="No images uploaded yet"
            description="Upload your first photo to begin resizing, compressing, or converting."
            actionLabel="Upload Image"
            onAction={() => navigate('/upload')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentImages.map((img) => (
              <div
                key={img._id}
                className="bg-white border border-surface-border rounded-xl overflow-hidden shadow-card group hover:border-charcoal transition-all flex flex-col"
              >
                {/* Preview Image Thumbnail */}
                <div className="h-44 bg-surface-dark relative overflow-hidden flex items-center justify-center">
                  <img
                    src={img.previewUrl}
                    alt={img.originalFilename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute top-2.5 right-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech font-bold uppercase bg-charcoal/80 text-white backdrop-blur-sm border border-white/10">
                      {img.originalFormat}
                    </span>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4
                      className="text-sm font-semibold text-charcoal truncate"
                      title={img.originalFilename}
                    >
                      {img.originalFilename}
                    </h4>
                    <div className="flex items-center gap-3 text-xs text-muted font-mono-tech mt-1">
                      <span>{formatBytes(img.originalSize)}</span>
                      <span>•</span>
                      <span>
                        {img.originalWidth > 0
                          ? `${img.originalWidth}×${img.originalHeight}`
                          : 'Original'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-surface-border flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-muted">{formatDate(img.createdAt)}</span>
                    <Link
                      to={`/studio?imageId=${img._id}`}
                      className="px-2.5 py-1 bg-surface hover:bg-accent hover:text-white border border-surface-border text-charcoal text-xs font-semibold rounded transition-colors flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Open in Studio</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

