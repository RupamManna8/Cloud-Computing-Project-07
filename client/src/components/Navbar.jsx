import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UploadCloud, Cloud, Menu } from 'lucide-react';

export const Navbar = ({ onMenuClick }) => {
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
      case '/architecture':
        return 'System Architecture';
      case '/settings':
        return 'System & Storage Settings';
      default:
        return 'Workspace';
    }
  };

  return (
    <header className="h-16 border-b border-surface-border bg-white px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg text-charcoal hover:bg-surface border border-transparent hover:border-surface-border shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-bold text-charcoal tracking-tight truncate">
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
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2 sm:py-1.5 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors shrink-0"
          >
            <UploadCloud className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Upload New</span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;

