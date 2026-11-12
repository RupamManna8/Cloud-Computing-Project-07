const ALLOWED_FORMATS = ['jpeg', 'jpg', 'png', 'webp'];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const MAX_DIMENSION = 6000;

export const validateUploadRequest = (req, res, next) => {
  const { filename, format, size } = req.body;

  if (!filename || typeof filename !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Filename is required.',
    });
  }

  // Prevent path traversal
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return res.status(400).json({
      success: false,
      message: 'Invalid filename. Path traversal is not allowed.',
    });
  }

  const ext = (format || filename.split('.').pop() || '').toLowerCase();
  const normalizedFormat = ext === 'jpg' ? 'jpeg' : ext;

  if (!ALLOWED_FORMATS.includes(normalizedFormat)) {
    return res.status(400).json({
      success: false,
      message: `Unsupported format "${ext}". Only JPEG, PNG, and WebP are supported.`,
    });
  }

  if (size && Number(size) > MAX_FILE_SIZE) {
    return res.status(400).json({
      success: false,
      message: `File size exceeds the 20MB limit. Provided size: ${(size / (1024 * 1024)).toFixed(2)} MB.`,
    });
  }

  req.validatedUpload = {
    filename,
    format: normalizedFormat,
    size: Number(size) || 0,
  };

  next();
};

export const validateProcessingOptions = (req, res, next) => {
  const { width, height, format, quality, fit, maintainAspectRatio } = req.body;

  const options = {};

  if (format) {
    const normFormat = format.toLowerCase() === 'jpg' ? 'jpeg' : format.toLowerCase();
    if (!['jpeg', 'png', 'webp'].includes(normFormat)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid output format. Must be jpeg, png, or webp.',
      });
    }
    options.format = normFormat;
  }

  if (quality !== undefined) {
    const q = Number(quality);
    if (isNaN(q) || q < 10 || q > 100) {
      return res.status(400).json({
        success: false,
        message: 'Quality must be a number between 10 and 100.',
      });
    }
    options.quality = q;
  } else {
    options.quality = 80; // default quality
  }

  if (width !== undefined && width !== null && width !== '') {
    const w = Number(width);
    if (isNaN(w) || w <= 0 || w > MAX_DIMENSION) {
      return res.status(400).json({
        success: false,
        message: `Width must be between 1 and ${MAX_DIMENSION} pixels.`,
      });
    }
    options.width = Math.round(w);
  }

  if (height !== undefined && height !== null && height !== '') {
    const h = Number(height);
    if (isNaN(h) || h <= 0 || h > MAX_DIMENSION) {
      return res.status(400).json({
        success: false,
        message: `Height must be between 1 and ${MAX_DIMENSION} pixels.`,
      });
    }
    options.height = Math.round(h);
  }

  if (fit) {
    if (!['cover', 'contain', 'inside', 'fill'].includes(fit)) {
      return res.status(400).json({
        success: false,
        message: 'Fit mode must be cover, contain, inside, or fill.',
      });
    }
    options.fit = fit;
  } else {
    options.fit = 'cover';
  }

  options.maintainAspectRatio = maintainAspectRatio !== false;

  req.validatedOptions = options;
  next();
};

