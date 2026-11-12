import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UploadCloud, Cloud, ShieldCheck } from 'lucide-react';

export const Navbar = () => {
  const location = useLocation();

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/dashboard':
        return 'Overview';
      case '/upload':
        return 'Upload Workspace';
      case '/studio':
        return 'Processing Studio';
      case '/history':
        return 'Image History';
      case '/settings':
        return 'System & Storage Settings';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="h-16 border-b border-surface-border bg-white px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-bold text-charcoal tracking-tight">
          {getPageTitle(location.pathname)}
        </h1>
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono-tech bg-surface border border-surface-border text-muted">
          <Cloud className="w-3 h-3 text-emerald-600" />
          <span>AWS S3 + MongoDB</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {location.pathname !== '/upload' && (
          <Link
            to="/upload"
            className="flex items-center gap-2 px-3.5 py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Upload New</span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;

