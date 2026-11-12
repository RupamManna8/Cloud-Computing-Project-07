import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileImage,
  CheckCircle,
  AlertCircle,
  X,
  ArrowRight,
  SlidersHorizontal,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import {
  presignUpload,
  uploadFileToS3,
  confirmUpload,
} from '../services/imageService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatBytes } from '../utils/formatters.js';

export const UploadWorkspace = () => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadedImageRecord, setUploadedImageRecord] = useState(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const { refreshAuth } = useAuth();
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file) => {
    setError('');
    setUploadSuccess(false);
    setUploadedImageRecord(null);

    // Validate format
    const validFormats = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validFormats.includes(file.type)) {
      setError(`Invalid file format "${file.type}". Only JPEG, PNG, and WebP are allowed.`);
      return;
    }

    // Validate size (20MB)
    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`File size exceeds 20MB limit. Selected size: ${formatBytes(file.size)}.`);
      return;
    }

    setSelectedFile(file);

    // Read preview and dimensions
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewSrc(e.target.result);
      const img = new Image();
      img.onload = () => {
        setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewSrc(null);
    setImageDimensions({ width: 0, height: 0 });
    setProgress(0);
    setError('');
    setUploadSuccess(false);
    setUploadedImageRecord(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setProgress(5);
    setError('');

    try {
      // 1. Get presigned upload URL from backend
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      const format = ext === 'jpg' ? 'jpeg' : ext;

      const presignData = await presignUpload({
        filename: selectedFile.name,
        format,
        size: selectedFile.size,
      });

      setProgress(25);

      // 2. Upload file directly to S3 (or backend streaming fallback)
      await uploadFileToS3(
        presignData.uploadUrl,
        selectedFile,
        presignData.isDirectS3,
        presignData.key,
        (percent) => {
          // Scale upload progress from 25% to 85%
          setProgress(25 + Math.round(percent * 0.6));
        }
      );

      setProgress(90);

      // 3. Confirm upload with backend & register final metadata
      const confirmed = await confirmUpload({
        imageId: presignData.imageId,
        key: presignData.key,
        width: imageDimensions.width,
        height: imageDimensions.height,
      });

      setProgress(100);
      setUploadSuccess(true);
      setUploadedImageRecord(confirmed);
      await refreshAuth();
    } catch (err) {
      console.error('Upload flow failed:', err);
      setError(
        err.response?.data?.message ||
          'Failed to complete upload to cloud storage. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-charcoal">Image Upload Workspace</h2>
        <p className="text-sm text-muted mt-1">
          Stream images securely into your Amazon S3 bucket with instant metadata validation.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Upload Error</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Success Banner */}
      {uploadSuccess && uploadedImageRecord && (
        <div className="p-6 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-emerald-950">
                Image Successfully Uploaded to Amazon S3!
              </h3>
              <p className="text-xs text-emerald-700">
                Metadata extracted and synced with MongoDB. Ready for resizing and compression.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => navigate(`/studio?imageId=${uploadedImageRecord._id}`)}
              className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Open in Processing Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={clearSelection}
              className="px-4 py-2.5 bg-white border border-surface-border text-charcoal hover:border-charcoal text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Upload Another Image</span>
            </button>
          </div>
        </div>
      )}

      {!selectedFile ? (
        /* Drag & Drop Area */
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-accent bg-accent/5 scale-[1.01]'
              : 'border-surface-border bg-white hover:border-accent hover:bg-surface/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInput}
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-4">
            <UploadCloud className="w-8 h-8 stroke-[1.75]" />
          </div>

          <h3 className="text-lg font-bold text-charcoal mb-1">
            Drag and drop your image here
          </h3>
          <p className="text-sm text-muted max-w-sm mx-auto mb-6">
            Or browse from your local files. Supported: JPEG, PNG, and modern WebP up to 20MB.
          </p>

          <button
            type="button"
            className="px-5 py-2.5 bg-charcoal text-white text-xs font-bold rounded-lg hover:bg-charcoal-light shadow-sm transition-colors"
          >
            Select from Device
          </button>

          <div className="mt-8 pt-6 border-t border-surface-border flex flex-wrap items-center justify-center gap-6 text-xs text-muted font-mono-tech">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Max 20 MB
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Up to 6000×6000 px
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Private S3 Storage
            </span>
          </div>
        </div>
      ) : (
        /* Image Preview & Details Card */
        <div className="bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center text-charcoal border border-surface-border">
                <FileImage className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-charcoal truncate max-w-md">
                  {selectedFile.name}
                </h4>
                <div className="flex items-center gap-3 text-xs text-muted font-mono-tech mt-0.5">
                  <span>{formatBytes(selectedFile.size)}</span>
                  <span>•</span>
                  <span>{selectedFile.type.replace('image/', '').toUpperCase()}</span>
                  {imageDimensions.width > 0 && (
                    <>
                      <span>•</span>
                      <span>
                        {imageDimensions.width} × {imageDimensions.height} px
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {!uploading && !uploadSuccess && (
              <button
                onClick={clearSelection}
                className="p-1.5 text-muted hover:text-charcoal rounded-lg hover:bg-surface border border-transparent hover:border-surface-border transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Visual Image Preview */}
          <div className="h-72 w-full rounded-xl bg-surface-dark border border-surface-border overflow-hidden flex items-center justify-center p-2 relative">
            <img
              src={previewSrc}
              alt="Upload preview"
              className="max-h-full max-w-full object-contain rounded"
            />
          </div>

          {/* Progress Bar */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono-tech">
                <span className="text-charcoal font-semibold">Streaming to Amazon S3...</span>
                <span className="text-accent font-bold">{progress}%</span>
              </div>
              <div className="w-full bg-surface-border h-2 rounded-full overflow-hidden">
                <div
                  className="bg-accent h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Upload Button */}
          {!uploadSuccess && (
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
              <button
                onClick={clearSelection}
                disabled={uploading}
                className="px-4 py-2.5 text-xs font-semibold text-muted hover:text-charcoal transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-4 h-4 stroke-[2.5]" />
                    <span>Upload to Cloud</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadWorkspace;

