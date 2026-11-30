import React, { useState, useEffect } from 'react';
import {
  User,
  HardDrive,
  Cloud,
  Database,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Shield,
  Cpu,
  Save,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { formatDate } from '../utils/formatters.js';
import LoadingState from '../components/LoadingState.jsx';

const StatusBanner = ({ feedback }) => {
  if (!feedback?.message) return null;
  const isError = feedback.type === 'error';
  return (
    <div
      className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
        isError
          ? 'bg-red-50 border-red-200 text-red-700'
          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
      }`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
      )}
      <span>{feedback.message}</span>
    </div>
  );
};

const getStatusBadgeClasses = (status) => {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'connected' || normalized === 'active') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (normalized === 'local-fallback' || normalized === 'connecting') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-red-50 text-red-700 border-red-200';
};

export const Settings = () => {
  const { user, updateProfile, updatePassword } = useAuth();

  // Account Profile form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  // Infrastructure health state
  const [health, setHealth] = useState(null);
  const [checkingHealth, setCheckingHealth] = useState(true);
  const [healthError, setHealthError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const fetchHealth = async () => {
    setCheckingHealth(true);
    setHealthError('');
    try {
      const res = await api.get('/health');
      setHealth(res.data);
    } catch (err) {
      setHealthError(err.response?.data?.message || 'Unable to reach API health endpoint.');
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const isProfileDirty =
    name.trim() !== (user?.name || '') || email.trim().toLowerCase() !== (user?.email || '');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (!name.trim()) {
      setProfileFeedback({ type: 'error', message: 'Full name cannot be empty.' });
      return;
    }
    if (!email.trim()) {
      setProfileFeedback({ type: 'error', message: 'Email address cannot be empty.' });
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      setProfileFeedback({ type: 'success', message: 'Profile details updated successfully.' });
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordFeedback({ type: 'error', message: 'All password fields are required.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password must be at least 6 characters long.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      await updatePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({ type: 'success', message: 'Password updated successfully.' });
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-charcoal">System & Settings</h2>
        <p className="text-sm text-muted mt-1">
          Manage your account profile, security credentials, and live cloud infrastructure diagnostics.
        </p>
      </div>

      {/* 1. Account Profile Card */}
      <form
        onSubmit={handleProfileSubmit}
        className="bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center font-bold shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">User Account Profile</h3>
              <p className="text-xs text-muted">
                Update your display name and login email address
              </p>
            </div>
          </div>

          <div className="px-3 py-1.5 bg-surface rounded-lg border border-surface-border text-xs">
            <span className="text-[10px] font-mono-tech text-muted uppercase mr-2">
              Member Since
            </span>
            <span className="font-semibold text-charcoal">{formatDate(user?.createdAt)}</span>
          </div>
        </div>

        <StatusBanner feedback={profileFeedback} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-[10px] font-mono-tech text-muted uppercase mb-1.5"
            >
              Full Name
            </label>
            <input
              id="settings-name"
              type="text"
              maxLength={50}
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setProfileFeedback(null);
              }}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-surface-border focus:border-accent focus:bg-white outline-none text-sm font-medium text-charcoal transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="settings-email"
              className="block text-[10px] font-mono-tech text-muted uppercase mb-1.5"
            >
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setProfileFeedback(null);
              }}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-surface-border focus:border-accent focus:bg-white outline-none text-sm font-medium text-charcoal transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {isProfileDirty && (
            <button
              type="button"
              onClick={() => {
                setName(user?.name || '');
                setEmail(user?.email || '');
                setProfileFeedback(null);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-muted hover:text-charcoal rounded-lg border border-surface-border hover:bg-surface transition-colors"
            >
              Discard
            </button>
          )}
          <button
            type="submit"
            disabled={savingProfile || !isProfileDirty}
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>

      {/* 2. Security & Password Card */}
      <form
        onSubmit={handlePasswordSubmit}
        className="bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-5"
      >
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-charcoal text-white flex items-center justify-center font-bold shrink-0">
              <Shield className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Security & Password</h3>
              <p className="text-xs text-muted">
                Authenticated via HTTP-only JWT cookies — rotate your password anytime
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-charcoal rounded-lg border border-surface-border hover:bg-surface transition-colors flex items-center gap-1.5"
          >
            {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPasswords ? 'Hide' : 'Show'}</span>
          </button>
        </div>

        <StatusBanner feedback={passwordFeedback} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="current-password"
              className="block text-[10px] font-mono-tech text-muted uppercase mb-1.5"
            >
              Current Password
            </label>
            <input
              id="current-password"
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                setPasswordFeedback(null);
              }}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-surface-border focus:border-accent focus:bg-white outline-none text-sm font-medium text-charcoal transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="block text-[10px] font-mono-tech text-muted uppercase mb-1.5"
            >
              New Password
            </label>
            <input
              id="new-password"
              type={showPasswords ? 'text' : 'password'}
              minLength={6}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setPasswordFeedback(null);
              }}
              placeholder="Min. 6 characters"
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-surface-border focus:border-accent focus:bg-white outline-none text-sm font-medium text-charcoal transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-[10px] font-mono-tech text-muted uppercase mb-1.5"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type={showPasswords ? 'text' : 'password'}
              minLength={6}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setPasswordFeedback(null);
              }}
              placeholder="Repeat new password"
              className="w-full px-3.5 py-2.5 bg-surface rounded-xl border border-surface-border focus:border-accent focus:bg-white outline-none text-sm font-medium text-charcoal transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            disabled={savingPassword || (!currentPassword && !newPassword && !confirmPassword)}
            className="px-4 py-2 bg-charcoal hover:bg-charcoal-light text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
          </button>
        </div>
      </form>

      {/* 3. Cloud Infrastructure Card (Live Telemetry) */}
      <div className="bg-white border border-surface-border rounded-2xl p-6 shadow-card space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-charcoal text-white flex items-center justify-center font-bold">
              <Cloud className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">
                Cloud & Database Infrastructure
              </h3>
              <p className="text-xs text-muted">
                Live telemetry from API runtime
                {health?.timestamp ? ` · Last checked ${new Date(health.timestamp).toLocaleTimeString()}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchHealth}
            disabled={checkingHealth}
            className="p-2 text-muted hover:text-charcoal rounded-lg border border-surface-border hover:bg-surface transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
            <span>{checkingHealth ? 'Checking...' : 'Check Health'}</span>
          </button>
        </div>

        {healthError && (
          <StatusBanner feedback={{ type: 'error', message: healthError }} />
        )}

        {checkingHealth && !health ? (
          <LoadingState label="Checking cloud services..." className="py-8 text-center" />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* S3 Box */}
          <div className="p-4 bg-surface rounded-xl border border-surface-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-accent" /> Amazon S3 Bucket
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono-tech border capitalize ${getStatusBadgeClasses(
                  health?.storage?.status
                )}`}
              >
                {health?.storage?.status || (checkingHealth ? 'checking' : 'unknown')}
              </span>
            </div>
            <div className="space-y-1 text-xs font-mono-tech">
              <div className="flex justify-between text-muted">
                <span>Bucket Name:</span>
                <span className="font-semibold text-charcoal">
                  {health?.storage?.bucket || 'Unavailable'}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Region:</span>
                <span className="font-semibold text-charcoal">
                  {health?.storage?.region || 'Unavailable'}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Presigning:</span>
                <span className="font-semibold text-charcoal">
                  v4 Signature (300s TTL)
                </span>
              </div>
            </div>
          </div>

          {/* MongoDB Box */}
          <div className="p-4 bg-surface rounded-xl border border-surface-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-600" /> MongoDB Database
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono-tech border capitalize ${getStatusBadgeClasses(
                  health?.database?.status
                )}`}
              >
                {health?.database?.status || (checkingHealth ? 'checking' : 'unknown')}
              </span>
            </div>
            <div className="space-y-1 text-xs font-mono-tech">
              <div className="flex justify-between text-muted">
                <span>Database:</span>
                <span className="font-semibold text-charcoal">
                  {health?.database?.name || 'Unavailable'}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Host:</span>
                <span className="font-semibold text-charcoal truncate max-w-[180px]" title={health?.database?.host}>
                  {health?.database?.host || 'Unavailable'}
                </span>
              </div>
              <div className="flex justify-between text-muted">
                <span>ORM/ODM:</span>
                <span className="font-semibold text-charcoal">
                  {health?.database?.odm || 'Unavailable'}
                </span>
              </div>
            </div>
          </div>
            </div>

            {/* Engine Specs */}
            <div className="p-4 bg-surface rounded-xl border border-surface-border space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-charcoal flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-accent" /> Image Processing Engine
                </span>
                <div className="flex items-center gap-3 font-mono-tech text-muted text-[11px]">
                  <span>Sharp {health?.engine?.sharpVersion || '—'}</span>
                  <span>Node {health?.engine?.nodeVersion || health?.nodeVersion || '—'}</span>
                  {typeof health?.uptimeSeconds === 'number' && (
                    <span>Uptime {health.uptimeSeconds}s</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Powered by high-throughput native libvips
                {health?.engine?.libvipsVersion ? ` (${health.engine.libvipsVersion})` : ''} executing
                in-memory buffer transformations with MozJPEG and WebP quantization in{' '}
                <span className="font-mono-tech text-charcoal">
                  {health?.environment || 'development'}
                </span>{' '}
                mode.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Settings;
