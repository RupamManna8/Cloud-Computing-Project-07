import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  SlidersHorizontal,
  Images,
  Settings,
  LogOut,
  Layers,
  HardDrive,
  Network,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { formatBytes } from '../utils/formatters.js';

export const Sidebar = ({ mobile = false, onNavigate }) => {
  const { user, stats, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Upload Workspace', path: '/upload', icon: UploadCloud },
    { label: 'Processing Studio', path: '/studio', icon: SlidersHorizontal },
    { label: 'Image History', path: '/history', icon: Images },
    { label: 'Architecture', path: '/architecture', icon: Network },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className={`${mobile ? 'w-[280px]' : 'w-64'} border-r border-surface-border bg-white flex flex-col h-screen sticky top-0 shrink-0`}>
      {/* Brand Header */}
      <div className="p-6 border-b border-surface-border flex items-center justify-between">
        <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-105">
            <Layers className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-charcoal">PixelForge</span>
            <span className="text-[10px] block font-mono-tech uppercase text-muted tracking-widest -mt-1">
              CLOUD LAB
            </span>
          </div>
        </NavLink>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono-tech uppercase tracking-wider text-muted font-medium">
          Workspace
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent/10 text-accent font-semibold'
                    : 'text-charcoal hover:bg-surface text-charcoal-light'
                }`
              }
            >
              <Icon className="w-4 h-4 stroke-[2]" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Storage Metrics Widget */}
      <div className="px-4 py-4 m-3 bg-surface border border-surface-border rounded-xl">
        <div className="flex items-center justify-between text-xs text-charcoal font-medium mb-1.5">
          <span className="flex items-center gap-1.5 text-muted">
            <HardDrive className="w-3.5 h-3.5 text-accent" />
            Storage Used
          </span>
          <span className="font-mono-tech font-semibold">
            {formatBytes(stats?.totalStorageBytes || 0)}
          </span>
        </div>
        <div className="w-full bg-surface-border h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-accent h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(
                100,
                Math.max(5, ((stats?.totalStorageBytes || 0) / (50 * 1024 * 1024)) * 100)
              )}%`,
            }}
          />
        </div>
        <div className="flex justify-between items-center mt-2 text-[10px] text-muted font-mono-tech">
          <span>{stats?.imageCount || 0} images</span>
          <span>{stats?.processedCount || 0} processed</span>
        </div>
      </div>

      {/* User Card & Logout Footer */}
      <div className="p-4 border-t border-surface-border flex items-center justify-between bg-surface/50">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-charcoal text-white flex items-center justify-center text-xs font-bold uppercase shrink-0">
            {user?.name ? user.name.slice(0, 2) : 'PF'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-charcoal truncate">{user?.name || 'User'}</p>
            <p className="text-[11px] text-muted truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Sign out"
          className="p-1.5 text-muted hover:text-accent hover:bg-white rounded-lg border border-transparent hover:border-surface-border transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

