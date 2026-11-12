import React from 'react';

export const StatBadge = ({ label, value, variant = 'default', className = '' }) => {
  const variantStyles = {
    default: 'bg-surface-border/40 text-charcoal border-surface-border',
    accent: 'bg-accent/10 text-accent border-accent/20',
    lavender: 'bg-lavender/30 text-charcoal-light border-lavender',
    dark: 'bg-surface-dark text-white border-surface-dark',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-tech border rounded ${
        variantStyles[variant] || variantStyles.default
      } ${className}`}
    >
      {label && <span className="text-muted uppercase text-[10px] tracking-wider">{label}:</span>}
      <span className="font-semibold">{value}</span>
    </div>
  );
};

export default StatBadge;

