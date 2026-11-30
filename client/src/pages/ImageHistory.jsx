import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Images,
  Search,
  Filter,
  Download,
  Trash2,
  SlidersHorizontal,
  LayoutGrid,
  List,
  AlertCircle,
  ExternalLink,
  Layers,
} from 'lucide-react';
import {
  fetchImages,
  deleteImage,
  fetchDownloadUrl,
} from '../services/imageService.js';
import { formatBytes, formatDate } from '../utils/formatters.js';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const ImageHistory = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { refreshAuth } = useAuth();

  const loadImages = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchImages({ search, format: formatFilter });
      setImages(data);
    } catch (err) {
      console.error('Failed to load image library:', err);
      setError('Failed to fetch image records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();
  }, [search, formatFilter]);

  const handleDelete = async (id, filename) => {
    if (!window.confirm(`Are you sure you want to delete "${filename}" and all its processed versions from S3 and MongoDB?`)) {
      return;
    }

    setDeletingId(id);
    try {
      await deleteImage(id);
      setImages((prev) => prev.filter((img) => img._id !== id));
      await refreshAuth();
    } catch (err) {
      console.error('Failed to delete image:', err);
      alert('Failed to delete image. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (id) => {
    try {
      const res = await fetchDownloadUrl(id);
      if (res.downloadUrl) {
        window.open(res.downloadUrl, '_blank');
      }
    } catch (err) {
      console.error('Failed to retrieve download link:', err);
      alert('Unable to generate download URL.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal">Image History & Library</h2>
          <p className="text-sm text-muted mt-0.5">
            Manage your original S3 images and processed output variants.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center bg-surface border border-surface-border rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'grid' ? 'bg-white shadow-sm text-charcoal' : 'text-muted'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'list' ? 'bg-white shadow-sm text-charcoal' : 'text-muted'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <Link
            to="/upload"
            className="px-3.5 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
          >
            Upload New
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename..."
            className="w-full pl-9 pr-4 py-2 bg-white rounded-lg border border-surface-border focus:border-accent outline-none text-xs"
          />
        </div>

        {/* Format Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'jpeg', 'png', 'webp'].map((fmt) => (
            <button
              key={fmt}
              onClick={() => setFormatFilter(fmt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-tech capitalize transition-colors ${
                formatFilter === fmt
                  ? 'bg-charcoal text-white font-semibold'
                  : 'bg-white border border-surface-border text-muted hover:border-charcoal'
              }`}
            >
              {fmt === 'all' ? 'All Formats' : fmt.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading images..." />
      ) : error ? (
        <div
          className="py-12 text-center space-y-3"
          role="alert"
        >
          <AlertCircle className="w-8 h-8 mx-auto text-red-600" />
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={loadImages}
            className="px-4 py-2 bg-white border border-surface-border text-charcoal text-xs font-semibold rounded-lg hover:border-charcoal transition-colors"
          >
            Try Again
          </button>
        </div>
      ) : images.length === 0 ? (
        <EmptyState
          title="No images match your query"
          description="Try selecting a different format filter or upload a new image."
          actionLabel="Upload Image"
          onAction={() => navigate('/upload')}
        />
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((img) => (
            <div
              key={img._id}
              className="bg-white border border-surface-border rounded-xl overflow-hidden shadow-card group hover:border-charcoal transition-all flex flex-col justify-between"
            >
              <div className="h-48 bg-surface-dark relative overflow-hidden flex items-center justify-center">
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

              <div className="p-4 space-y-3">
                <div>
                  <h4
                    className="text-sm font-semibold text-charcoal truncate"
                    title={img.originalFilename}
                  >
                    {img.originalFilename}
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-muted font-mono-tech mt-1">
                    <span>{formatBytes(img.originalSize)}</span>
                    <span>•</span>
                    <span>{img.originalWidth > 0 ? `${img.originalWidth}×${img.originalHeight}` : 'Original'}</span>
                    <span>•</span>
                    <span className="text-accent">{img.processedCount || 0} variants</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-surface-border flex items-center justify-between">
                  <span className="text-[11px] text-muted">{formatDate(img.createdAt)}</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDownload(img._id)}
                      title="Download original"
                      className="p-1.5 text-muted hover:text-charcoal rounded hover:bg-surface border border-transparent hover:border-surface-border transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDelete(img._id, img.originalFilename)}
                      disabled={deletingId === img._id}
                      title="Delete image & S3 files"
                      className="p-1.5 text-muted hover:text-red-600 rounded hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <Link
                      to={`/studio?imageId=${img._id}`}
                      className="px-2.5 py-1 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded shadow-sm transition-colors flex items-center gap-1"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Studio</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white border border-surface-border rounded-xl overflow-hidden shadow-card">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border bg-surface text-[11px] font-mono-tech uppercase text-muted">
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Filename</th>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4">Dimensions</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Uploaded</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-xs">
              {images.map((img) => (
                <tr key={img._id} className="hover:bg-surface/50 transition-colors">
                  <td className="py-2.5 px-4">
                    <img
                      src={img.previewUrl}
                      alt={img.originalFilename}
                      className="w-10 h-10 object-cover rounded bg-surface-dark"
                    />
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-charcoal truncate max-w-xs">
                    {img.originalFilename}
                  </td>
                  <td className="py-2.5 px-4 font-mono-tech uppercase">{img.originalFormat}</td>
                  <td className="py-2.5 px-4 font-mono-tech text-muted">
                    {img.originalWidth > 0 ? `${img.originalWidth}×${img.originalHeight}` : '—'}
                  </td>
                  <td className="py-2.5 px-4 font-mono-tech">{formatBytes(img.originalSize)}</td>
                  <td className="py-2.5 px-4 text-muted">{formatDate(img.createdAt)}</td>
                  <td className="py-2.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleDownload(img._id)}
                      className="p-1 text-muted hover:text-charcoal"
                      title="Download"
                    >
                      <Download className="w-4 h-4 inline" />
                    </button>
                    <button
                      onClick={() => handleDelete(img._id, img.originalFilename)}
                      className="p-1 text-muted hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                    <Link
                      to={`/studio?imageId=${img._id}`}
                      className="px-2 py-1 bg-surface hover:bg-accent hover:text-white border border-surface-border rounded font-semibold text-[11px] inline-block"
                    >
                      Studio
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ImageHistory;

