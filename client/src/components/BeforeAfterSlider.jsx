import React, { useState, useRef, useCallback } from 'react';

export const BeforeAfterSlider = ({
  beforeImage,
  afterImage,
  beforeLabel = 'Original',
  afterLabel = 'Processed',
  className = '',
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setSliderPosition(percentage);
  }, []);

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    handleMove(e.clientX);
  };

  return (
    <div
      ref={containerRef}
      className={`relative select-none overflow-hidden rounded-lg border border-surface-border bg-surface-dark cursor-ew-resize group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setIsDragging(false)}
      onMouseDown={handleMouseDown}
      onTouchStart={(e) => {
        setIsDragging(true);
        handleMove(e.touches[0].clientX);
      }}
    >
      {/* After (Processed) Image - Bottom Layer */}
      <img
        src={afterImage || beforeImage}
        alt={afterLabel}
        className="w-full h-full object-contain pointer-events-none block"
      />

      {/* Before (Original) Image - Clipped Top Layer */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />
      </div>

      {/* Divider Bar & Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-surface-dark border-2 border-white flex items-center justify-center shadow-lg text-white">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M8.5 7l-5 5 5 5V7zm7 10l5-5-5-5v10z" />
          </svg>
        </div>
      </div>

      {/* Badges */}
      <div className="absolute top-3 left-3 z-30 pointer-events-none">
        <span className="px-2 py-1 text-xs font-mono-tech bg-charcoal/80 text-white backdrop-blur-sm rounded border border-white/10 uppercase tracking-wider">
          {beforeLabel}
        </span>
      </div>
      <div className="absolute top-3 right-3 z-30 pointer-events-none">
        <span className="px-2 py-1 text-xs font-mono-tech bg-accent text-white backdrop-blur-sm rounded shadow-sm uppercase tracking-wider font-semibold">
          {afterLabel}
        </span>
      </div>
    </div>
  );
};

export default BeforeAfterSlider;

