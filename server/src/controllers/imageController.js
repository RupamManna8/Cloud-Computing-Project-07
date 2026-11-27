import mongoose from 'mongoose';
import path from 'path';
import Image from '../models/Image.js';
import ProcessedImage from '../models/ProcessedImage.js';
import {
  generatePresignedUploadUrl,
  generatePresignedDownloadUrl,
  generatePreviewUrl,
  getObjectBuffer,
  putObjectBuffer,
  deleteObject,
} from '../services/s3Service.js';
import {
  processImageBuffer,
  getImageMetadata,
} from '../services/imageProcessingService.js';

/**
 * @route   POST /api/images/presign
 * @desc    Generate presigned upload URL and initialize pending image in MongoDB
 */
export const presignUpload = async (req, res, next) => {
  try {
    const { filename, format, size } = req.validatedUpload;
    const userId = req.user.id;

    // Generate MongoDB ObjectId upfront
    const imageId = new mongoose.Types.ObjectId();

    // S3 object key: users/{userId}/originals/{imageId}/{filename}
    // Clean filename of spaces and special chars
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `users/${userId}/originals/${imageId}/${sanitizedFilename}`;

    const contentType = `image/${format === 'jpg' ? 'jpeg' : format}`;
    const expiresIn = req.user.preferences?.presignExpirySeconds || 300;
    const { uploadUrl, isDirectS3 } = await generatePresignedUploadUrl(key, contentType, expiresIn);

    // Create pending image record
    const image = await Image.create({
      _id: imageId,
      userId,
      originalFilename: filename,
      originalKey: key,
      originalFormat: format,
      originalSize: size,
      status: 'pending',
    });

    res.status(200).json({
      success: true,
      data: {
        imageId: image._id,
        uploadUrl,
        key,
        filename,
        format,
        size,
        isDirectS3,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/images/direct-upload
 * @desc    Direct fallback upload endpoint (buffer received directly via HTTP PUT/POST)
 */
export const directUpload = async (req, res, next) => {
  try {
    const { key } = req.query;
    if (!key) {
      return res.status(400).json({ success: false, message: 'Key query param is required.' });
    }

    const contentType = req.headers['content-type'] || 'image/jpeg';
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', async () => {
      try {
        const buffer = Buffer.concat(chunks);
        await putObjectBuffer(key, buffer, contentType);
        res.status(200).json({ success: true, message: 'Uploaded successfully.' });
      } catch (err) {
        next(err);
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/images/confirm-upload
 * @desc    Confirm upload to S3, extract metadata using Sharp, and finalize image record
 */
export const confirmUpload = async (req, res, next) => {
  try {
    const { imageId, key, width, height } = req.body;
    const userId = req.user.id;

    const image = await Image.findOne({ _id: imageId, userId });
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image record not found.' });
    }

    // Try extracting real dimensions from the uploaded image buffer
    let detectedWidth = width || 0;
    let detectedHeight = height || 0;
    let detectedSize = image.originalSize;
    let detectedFormat = image.originalFormat;

    try {
      const buffer = await getObjectBuffer(key || image.originalKey);
      if (buffer && buffer.length > 0) {
        const meta = await getImageMetadata(buffer);
        detectedWidth = meta.width;
        detectedHeight = meta.height;
        detectedSize = meta.size;
        detectedFormat = meta.format;
      }
    } catch (bufferErr) {
      console.warn(`[confirmUpload] Dimension inspection fallback: ${bufferErr.message}`);
    }

    image.status = 'uploaded';
    image.originalWidth = detectedWidth;
    image.originalHeight = detectedHeight;
    image.originalSize = detectedSize;
    image.originalFormat = detectedFormat;
    await image.save();

    const previewUrl = await generatePreviewUrl(image.originalKey);

    res.status(200).json({
      success: true,
      message: 'Upload confirmed successfully.',
      data: {
        ...image.toObject(),
        previewUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/images
 * @desc    Get user's images with search, filter, and presigned preview URLs
 */
export const getImages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { search, format } = req.query;

    const query = { userId };

    if (search) {
      query.originalFilename = { $regex: search, $options: 'i' };
    }

    if (format && format !== 'all') {
      const normFormat = format.toLowerCase() === 'jpg' ? 'jpeg' : format.toLowerCase();
      query.originalFormat = normFormat;
    }

    const images = await Image.find(query).sort({ createdAt: -1 });

    // Populate preview URLs
    const enrichedImages = await Promise.all(
      images.map(async (img) => {
        const previewUrl = await generatePreviewUrl(img.originalKey);
        const processedCount = await ProcessedImage.countDocuments({ imageId: img._id });
        return {
          ...img.toObject(),
          previewUrl,
          processedCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enrichedImages.length,
      data: enrichedImages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/images/:id
 * @desc    Get single image with its processed versions
 */
export const getImageById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const image = await Image.findOne({ _id: req.params.id, userId });

    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    const downloadExpiry = req.user.preferences?.presignExpirySeconds || 300;
    const previewUrl = await generatePreviewUrl(image.originalKey);
    const downloadUrl = await generatePresignedDownloadUrl(image.originalKey, image.originalFilename, downloadExpiry);

    const processedImages = await ProcessedImage.find({ imageId: image._id }).sort({ createdAt: -1 });

    const enrichedProcessed = await Promise.all(
      processedImages.map(async (proc) => ({
        ...proc.toObject(),
        previewUrl: await generatePreviewUrl(proc.outputKey),
        downloadUrl: await generatePresignedDownloadUrl(
          proc.outputKey,
          `processed_${path.parse(image.originalFilename).name}.${proc.outputFormat}`,
          downloadExpiry
        ),
      }))
    );

    res.status(200).json({
      success: true,
      data: {
        ...image.toObject(),
        previewUrl,
        downloadUrl,
        processedVariants: enrichedProcessed,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/images/:id/process
 * @desc    Process an image using Sharp (resize, format conversion, compression)
 */
export const processImage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const imageId = req.params.id;
    const options = req.validatedOptions;

    const image = await Image.findOne({ _id: imageId, userId });
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    image.status = 'processing';
    await image.save();

    // 1. Fetch original buffer from S3/storage
    const originalBuffer = await getObjectBuffer(image.originalKey);

    // 2. Process image with Sharp
    const result = await processImageBuffer(originalBuffer, options);

    // 3. S3 object key for processed file:
    // users/{userId}/processed/{imageId}/{filename_without_ext}_{timestamp}.{format}
    const parsedName = path.parse(image.originalFilename);
    const timestamp = Date.now();
    const processedFilename = `${parsedName.name}_processed_${result.quality}q_${timestamp}.${result.outputFormat}`;
    const outputKey = `users/${userId}/processed/${image._id}/${processedFilename}`;

    // 4. Upload processed buffer to S3
    await putObjectBuffer(outputKey, result.buffer, result.mimeType);

    // 5. Save ProcessedImage record in MongoDB
    const processedRecord = await ProcessedImage.create({
      imageId: image._id,
      userId,
      outputKey,
      outputFormat: result.outputFormat,
      outputSize: result.outputSize,
      width: result.width,
      height: result.height,
      quality: result.quality,
      compressionPercentage: result.compressionPercentage,
      processingDuration: result.processingDuration,
      options: {
        fit: options.fit,
        maintainAspectRatio: options.maintainAspectRatio,
        resizeApplied: result.resizeApplied,
      },
    });

    image.status = 'completed';
    await image.save();

    const downloadExpiry = req.user.preferences?.presignExpirySeconds || 300;
    const previewUrl = await generatePreviewUrl(outputKey);
    const downloadUrl = await generatePresignedDownloadUrl(outputKey, processedFilename, downloadExpiry);

    res.status(201).json({
      success: true,
      message: 'Image processed successfully.',
      data: {
        ...processedRecord.toObject(),
        previewUrl,
        downloadUrl,
        originalFilename: image.originalFilename,
        originalSize: image.originalSize,
        originalWidth: image.originalWidth,
        originalHeight: image.originalHeight,
        originalFormat: image.originalFormat,
      },
    });
  } catch (error) {
    // Revert status to failed if error occurs
    await Image.findByIdAndUpdate(req.params.id, { status: 'failed' }).catch(() => {});
    next(error);
  }
};

/**
 * @route   GET /api/images/:id/processed
 * @desc    Get all processed variations of an image
 */
export const getProcessedImages = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const imageId = req.params.id;

    const image = await Image.findOne({ _id: imageId, userId });
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    const processed = await ProcessedImage.find({ imageId, userId }).sort({ createdAt: -1 });

    const enriched = await Promise.all(
      processed.map(async (proc) => ({
        ...proc.toObject(),
        previewUrl: await generatePreviewUrl(proc.outputKey),
        downloadUrl: await generatePresignedDownloadUrl(proc.outputKey),
      }))
    );

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/images/:id/download
 * @desc    Get secure presigned download URL for an original image
 */
export const getDownloadUrl = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const image = await Image.findOne({ _id: req.params.id, userId });

    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    const downloadExpiry = req.user.preferences?.presignExpirySeconds || 300;
    const downloadUrl = await generatePresignedDownloadUrl(image.originalKey, image.originalFilename, downloadExpiry);

    res.status(200).json({
      success: true,
      downloadUrl,
      filename: image.originalFilename,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/images/processed/:processedId/download
 * @desc    Get secure presigned download URL for a processed image
 */
export const getProcessedDownloadUrl = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const processed = await ProcessedImage.findOne({ _id: req.params.processedId, userId }).populate('imageId');

    if (!processed) {
      return res.status(404).json({ success: false, message: 'Processed image not found.' });
    }

    const baseName = processed.imageId?.originalFilename
      ? path.parse(processed.imageId.originalFilename).name
      : 'image';
    const downloadFilename = `${baseName}_processed.${processed.outputFormat}`;
    const downloadExpiry = req.user.preferences?.presignExpirySeconds || 300;
    const downloadUrl = await generatePresignedDownloadUrl(processed.outputKey, downloadFilename, downloadExpiry);

    res.status(200).json({
      success: true,
      downloadUrl,
      filename: downloadFilename,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/images/:id
 * @desc    Delete an image, its processed variants, and corresponding S3 objects
 */
export const deleteImage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const imageId = req.params.id;

    const image = await Image.findOne({ _id: imageId, userId });
    if (!image) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    // 1. Delete original object from S3
    await deleteObject(image.originalKey);

    // 2. Find and delete all processed variants from S3
    const processedList = await ProcessedImage.find({ imageId });
    for (const proc of processedList) {
      await deleteObject(proc.outputKey);
    }

    // 3. Delete records from MongoDB
    await ProcessedImage.deleteMany({ imageId });
    await Image.deleteOne({ _id: imageId });

    res.status(200).json({
      success: true,
      message: 'Image and all processed variations successfully deleted.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/images/raw
 * @desc    Direct raw image stream (fallback preview handler)
 */
export const getRawImage = async (req, res, next) => {
  try {
    const { key, filename } = req.query;
    if (!key) {
      return res.status(400).send('Key parameter required');
    }

    const buffer = await getObjectBuffer(key);
    const ext = path.extname(key).replace('.', '').toLowerCase();
    const mimeTypes = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
    };

    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    if (filename) {
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    }
    res.send(buffer);
  } catch (error) {
    res.status(404).send('Image object not found');
  }
};

