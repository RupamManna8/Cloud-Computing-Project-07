import React from 'react';

export const LoadingState = ({ label, className = 'py-20 text-center' }) => (
  <div className={className} role="status" aria-live="polite">
    <div
      className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3"
      aria-hidden="true"
    />
    <p className="text-xs font-mono-tech uppercase text-muted tracking-widest">{label}</p>
  </div>
);

export default LoadingState;
