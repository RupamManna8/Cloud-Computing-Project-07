import sharp from 'sharp';

/**
 * Extract image metadata using Sharp
 */
export const getImageMetadata = async (buffer) => {
  const image = sharp(buffer);
  const metadata = await image.metadata();
  return {
    width: metadata.width || 0,
    height: metadata.height || 0,
    format: metadata.format ? metadata.format.toLowerCase() : 'unknown',
    size: buffer.length,
    channels: metadata.channels,
    hasAlpha: metadata.hasAlpha,
  };
};

/**
 * Process image with Sharp: resize, format convert, compress
 */
export const processImageBuffer = async (buffer, options = {}) => {
  const startTime = Date.now();
  const originalSize = buffer.length;

  // Extract initial metadata
  const originalMeta = await getImageMetadata(buffer);

  let pipeline = sharp(buffer);

  // 1. Resizing
  const { width, height, fit = 'cover', maintainAspectRatio = true } = options;
  let resizeApplied = false;

  if (width || height) {
    const resizeOpts = {
      fit: fit === 'fill' ? sharp.fit.fill : sharp.fit[fit] || sharp.fit.cover,
      withoutEnlargement: false,
    };

    if (maintainAspectRatio && (!width || !height)) {
      // One dimension is specified; sharp preserves aspect ratio automatically
      pipeline = pipeline.resize(width || null, height || null, resizeOpts);
    } else if (maintainAspectRatio && width && height) {
      // Both dimensions provided, preserve aspect ratio inside the box
      pipeline = pipeline.resize(width, height, {
        fit: sharp.fit.inside,
        withoutEnlargement: false,
      });
    } else {
      // Direct resizing
      pipeline = pipeline.resize(width || null, height || null, resizeOpts);
    }
    resizeApplied = true;
  }

  // 2. Format & Compression
  const targetFormat = (options.format || originalMeta.format || 'jpeg').toLowerCase();
  const quality = Math.min(100, Math.max(10, Number(options.quality) || 80));

  let mimeType = 'image/jpeg';
  if (targetFormat === 'png') {
    mimeType = 'image/png';
    // PNG compression: compressionLevel (0-9) and quality (palette quantization if supported)
    const compressionLevel = Math.min(9, Math.max(1, Math.round(10 - quality / 10)));
    pipeline = pipeline.png({
      quality,
      compressionLevel,
      adaptiveFiltering: true,
      force: true,
    });
  } else if (targetFormat === 'webp') {
    mimeType = 'image/webp';
    pipeline = pipeline.webp({
      quality,
      effort: 4,
      force: true,
    });
  } else {
    // Default to JPEG
    mimeType = 'image/jpeg';
    pipeline = pipeline.jpeg({
      quality,
      mozjpeg: true,
      force: true,
    });
  }

  // Execute processing pipeline
  const processedBuffer = await pipeline.toBuffer();
  const processingDuration = Date.now() - startTime;
  const processedSize = processedBuffer.length;

  // Extract final processed dimensions
  const processedMeta = await sharp(processedBuffer).metadata();

  // Compression percentage calculation: ((Original - Processed) / Original) * 100
  let compressionPercentage = 0;
  if (originalSize > 0) {
    compressionPercentage = ((originalSize - processedSize) / originalSize) * 100;
  }

  return {
    buffer: processedBuffer,
    mimeType,
    outputFormat: targetFormat === 'jpg' ? 'jpeg' : targetFormat,
    outputSize: processedSize,
    originalSize,
    width: processedMeta.width || originalMeta.width,
    height: processedMeta.height || originalMeta.height,
    originalWidth: originalMeta.width,
    originalHeight: originalMeta.height,
    quality,
    compressionPercentage: Number(compressionPercentage.toFixed(2)),
    processingDuration,
    resizeApplied,
  };
};

