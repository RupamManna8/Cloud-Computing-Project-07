import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  SlidersHorizontal,
  Maximize2,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertCircle,
  FileImage,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  ChevronDown,
} from 'lucide-react';
import {
  fetchImages,
  processImage,
  fetchProcessedDownloadUrl,
} from '../services/imageService.js';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import StatBadge from '../components/StatBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import { formatBytes, formatCompression } from '../utils/formatters.js';
import { useAuth } from '../context/AuthContext.jsx';
import { API_BASE_URL } from '../services/api.js';

export const ProcessingStudio = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshAuth } = useAuth();
  const userPrefs = user?.preferences || {};

  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loadingImages, setLoadingImages] = useState(true);
  const [libraryError, setLibraryError] = useState('');
  const [libraryRetry, setLibraryRetry] = useState(0);

  // Studio Controls State (initialized from user's saved settings)
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(
    userPrefs.maintainAspectRatio !== undefined ? userPrefs.maintainAspectRatio : true
  );
  const [fit, setFit] = useState(userPrefs.defaultFit || 'cover');
  const [format, setFormat] = useState(userPrefs.defaultFormat || 'webp');
  const [quality, setQuality] = useState(userPrefs.defaultQuality || 80);

  // Processing Result State
  const [processing, setProcessing] = useState(false);
  const [processedResult, setProcessedResult] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 1. Fetch available images from user library
  useEffect(() => {
    const loadLibrary = async () => {
      setLoadingImages(true);
      setLibraryError('');
      try {
        const imageList = await fetchImages();
        setImages(imageList);

        // Check if query param imageId is passed
        const targetId = searchParams.get('imageId');
        if (targetId) {
          const found = imageList.find((img) => img._id === targetId);
          if (found) {
            handleSelectImage(found);
          } else if (imageList.length > 0) {
            handleSelectImage(imageList[0]);
          }
        } else if (imageList.length > 0) {
          handleSelectImage(imageList[0]);
        }
      } catch (err) {
        console.error('Error fetching image library:', err);
        setLibraryError('Unable to load your image library.');
      } finally {
        setLoadingImages(false);
      }
    };

    loadLibrary();
  }, [searchParams, libraryRetry]);

  const handleSelectImage = async (img) => {
    setSelectedImage(img);
    invalidateProcessedResult();
    setError('');
    setSuccessMsg('');

    // Pre-fill dimensions
    if (img.originalWidth > 0) {
      setWidth(img.originalWidth);
      setHeight(img.originalHeight);
    } else {
      setWidth('');
      setHeight('');
    }

    // Apply user's preferred default output format (fallback away from identical webp if preferred)
    if (user?.preferences?.defaultFormat) {
      setFormat(user.preferences.defaultFormat);
    } else {
      setFormat(img.originalFormat === 'webp' ? 'jpeg' : 'webp');
    }
  };

  // Aspect ratio synchronization
  const handleWidthChange = (val) => {
    invalidateProcessedResult();
    setWidth(val);
    if (
      maintainAspectRatio &&
      selectedImage?.originalWidth &&
      selectedImage?.originalHeight &&
      val
    ) {
      const ratio = selectedImage.originalHeight / selectedImage.originalWidth;
      setHeight(Math.round(val * ratio));
    }
  };

  const handleHeightChange = (val) => {
    invalidateProcessedResult();
    setHeight(val);
    if (
      maintainAspectRatio &&
      selectedImage?.originalWidth &&
      selectedImage?.originalHeight &&
      val
    ) {
      const ratio = selectedImage.originalWidth / selectedImage.originalHeight;
      setWidth(Math.round(val * ratio));
    }
  };

  // Execute Sharp Processing
  const handleProcess = async () => {
    if (!selectedImage) return;
    invalidateProcessedResult();
    setProcessing(true);
    setError('');
    setSuccessMsg('');

    try {
      const payload = {
        format,
        quality: Number(quality),
        fit,
        maintainAspectRatio,
      };

      if (width) payload.width = Number(width);
      if (height) payload.height = Number(height);

      const result = await processImage(selectedImage._id, payload);
      setProcessedResult(result);
      setSuccessMsg('Image successfully processed and saved to S3!');
      await refreshAuth();
    } catch (err) {
      console.error('Processing error:', err);
      setError(err.response?.data?.message || 'Image processing failed. Please check parameters.');
    } finally {
      setProcessing(false);
    }
  };

  const invalidateProcessedResult = () => {
    setProcessedResult(null);
    setSuccessMsg('');
  };

  useEffect(() => {
    invalidateProcessedResult();
  }, [width, height, maintainAspectRatio, fit, format, quality, selectedImage]);

  if (loadingImages) {
    return <LoadingState label="Loading studio assets..." />;
  }

  if (libraryError) {
    return (
      <div className="py-12 text-center space-y-3" role="alert">
        <AlertCircle className="w-8 h-8 mx-auto text-red-600" />
        <p className="text-sm text-red-700">{libraryError}</p>
        <button
          type="button"
          onClick={() => setLibraryRetry((attempt) => attempt + 1)}
          className="px-4 py-2 bg-white border border-surface-border text-charcoal text-xs font-semibold rounded-lg hover:border-charcoal transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-2">
          <SlidersHorizontal className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-charcoal">Studio Workspace is Empty</h2>
        <p className="text-sm text-muted">
          You need an uploaded image to begin resizing, formatting, and compressing.
        </p>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
        >
          <span>Upload Image Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Studio Header & Image Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal flex items-center gap-2.5">
            <span>Processing Studio</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono-tech bg-accent/10 text-accent font-semibold border border-accent/20">
              Sharp 0.33
            </span>
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Real-time server-side image transformation and compression.
          </p>
        </div>

        {/* Image Dropdown Selector */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono-tech text-muted uppercase">Active Image:</span>
          <select
            value={selectedImage?._id || ''}
            onChange={(e) => {
              const found = images.find((i) => i._id === e.target.value);
              if (found) handleSelectImage(found);
            }}
            className="px-3 py-2 bg-white border border-surface-border rounded-lg text-xs font-semibold text-charcoal focus:border-accent outline-none"
          >
            {images.map((img) => (
              <option key={img._id} value={img._id}>
                {img.originalFilename} ({formatBytes(img.originalSize)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Studio Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7 cols): Interactive Visual Canvas */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-surface rounded-2xl border border-surface-border p-4 shadow-card">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-surface-border text-xs">
              <span className="font-mono-tech font-bold text-charcoal uppercase tracking-wider text-[11px]">
                {processedResult ? 'Interactive Comparison Slider' : 'Original Preview'}
              </span>
              <div className="flex items-center gap-2">
                <StatBadge
                  label="Format"
                  value={selectedImage?.originalFormat?.toUpperCase()}
                  variant="dark"
                />
                <StatBadge
                  label="Size"
                  value={formatBytes(selectedImage?.originalSize)}
                  variant="default"
                />
              </div>
            </div>

            {/* Canvas Preview Area */}
            <div className="h-96 w-full rounded-xl overflow-hidden bg-surface-dark border border-surface-border relative">
              {processedResult ? (
                <BeforeAfterSlider
                  beforeImage={selectedImage?.previewUrl}
                  afterImage={processedResult?.previewUrl}
                  beforeLabel={`Original (${formatBytes(selectedImage?.originalSize)})`}
                  afterLabel={`Processed (${formatBytes(processedResult?.outputSize)})`}
                  className="h-full w-full"
                />
              ) : (
                <img
                  src={selectedImage?.previewUrl}
                  alt={selectedImage?.originalFilename}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            {/* Processed Metrics Bar if Available */}
            {processedResult && (
              <div className="mt-4 p-3 bg-white rounded-xl border border-surface-border grid grid-cols-4 gap-2 text-center">
                <div>
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">
                    Processed Size
                  </span>
                  <span className="text-xs font-bold font-mono-tech text-charcoal">
                    {formatBytes(processedResult.outputSize)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">
                    Dimensions
                  </span>
                  <span className="text-xs font-bold font-mono-tech text-charcoal">
                    {processedResult.width} × {processedResult.height}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">
                    Reduction
                  </span>
                  <span
                    className={`text-xs font-bold font-mono-tech ${
                      processedResult.compressionPercentage > 0
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {formatCompression(processedResult.compressionPercentage)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-muted font-mono-tech uppercase">
                    Duration
                  </span>
                  <span className="text-xs font-bold font-mono-tech text-accent">
                    {processedResult.processingDuration} ms
                  </span>
                </div>
              </div>
            )}

            {/* Quick Download Action if Processed */}
            {processedResult && (
              <div className="mt-3 flex items-center justify-end">
                <a
                  href={processedResult.downloadUrl || `${API_BASE_URL}/images/processed/${processedResult._id}/download`}
                  download
                  className="px-4 py-2 bg-charcoal hover:bg-charcoal-light text-white text-xs font-bold rounded-lg shadow-sm transition-colors inline-flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Processed ({processedResult.outputFormat.toUpperCase()})</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Parameter Controls Studio Panel */}
        <div className="lg:col-span-5 bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <h3 className="text-base font-bold text-charcoal">Transform Controls</h3>
            <span className="text-[11px] font-mono-tech text-muted">Node.js Engine</span>
          </div>

          {/* 1. Format Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider font-mono-tech">
              Target Output Format
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['webp', 'jpeg', 'png'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    invalidateProcessedResult();
                    setFormat(fmt);
                  }}
                  className={`py-2 px-3 text-xs font-mono-tech font-bold rounded-lg border transition-all ${
                    format === fmt
                      ? 'bg-accent text-white border-accent shadow-sm'
                      : 'bg-surface text-charcoal border-surface-border hover:border-charcoal'
                  }`}
                >
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted">
              {format === 'webp'
                ? 'WebP offers next-gen compression with maximum fidelity.'
                : format === 'png'
                ? 'PNG retains lossless alpha transparency.'
                : 'JPEG provides universal photographic compatibility with MozJPEG.'}
            </p>
          </div>

          {/* 2. Resizing & Dimensions */}
          <div className="space-y-3 pt-3 border-t border-surface-border">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-charcoal uppercase tracking-wider font-mono-tech">
                Dimensions (Pixels)
              </label>
              <label className="flex items-center gap-1.5 text-xs text-muted cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={maintainAspectRatio}
                  onChange={(e) => {
                    invalidateProcessedResult();
                    setMaintainAspectRatio(e.target.checked);
                  }}
                  className="rounded text-accent focus:ring-accent"
                />
                <span>Lock Aspect Ratio</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-[10px] font-mono-tech text-muted uppercase mb-1">
                  Width (px)
                </span>
                <input
                  type="number"
                  min="1"
                  max="6000"
                  value={width}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  placeholder="Auto"
                  className="w-full px-3 py-2 rounded-lg border border-surface-border focus:border-accent outline-none text-xs font-mono-tech font-semibold"
                />
              </div>

              <div>
                <span className="block text-[10px] font-mono-tech text-muted uppercase mb-1">
                  Height (px)
                </span>
                <input
                  type="number"
                  min="1"
                  max="6000"
                  value={height}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  placeholder="Auto"
                  className="w-full px-3 py-2 rounded-lg border border-surface-border focus:border-accent outline-none text-xs font-mono-tech font-semibold"
                />
              </div>
            </div>

            {/* Fit mode selector */}
            <div>
              <span className="block text-[10px] font-mono-tech text-muted uppercase mb-1">
                Fit Strategy
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'cover', label: 'Cover' },
                  { id: 'contain', label: 'Contain' },
                  { id: 'inside', label: 'Inside' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      invalidateProcessedResult();
                      setFit(mode.id);
                    }}
                    className={`py-1.5 px-2 text-xs font-mono-tech rounded border transition-all ${
                      fit === mode.id
                        ? 'bg-charcoal text-white border-charcoal font-bold'
                        : 'bg-surface text-charcoal border-surface-border hover:border-charcoal'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Compression & Quality Slider */}
          <div className="space-y-2 pt-3 border-t border-surface-border">
            <div className="flex items-center justify-between text-xs font-mono-tech">
              <label className="font-semibold text-charcoal uppercase tracking-wider">
                Quality / Compression
              </label>
              <span className="font-bold text-accent px-2 py-0.5 bg-accent/10 rounded">
                {quality}%
              </span>
            </div>

            <input
              type="range"
              min="10"
              max="100"
              value={quality}
              onChange={(e) => {
                invalidateProcessedResult();
                setQuality(Number(e.target.value));
              }}
              className="w-full accent-accent cursor-pointer"
            />

            <div className="flex justify-between text-[10px] text-muted font-mono-tech">
              <span>10% (Maximum compression)</span>
              <span>80% (Sweet spot)</span>
              <span>100% (Lossless/Max)</span>
            </div>
          </div>

          {/* Process Image Action Button */}
          <div className="pt-4 border-t border-surface-border">
            <button
              onClick={handleProcess}
              disabled={processing}
              className="w-full py-3 bg-accent hover:bg-accent-hover text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing through Sharp...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Process Image in Cloud</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingStudio;

