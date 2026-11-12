import express from 'express';
import {
  presignUpload,
  directUpload,
  confirmUpload,
  getImages,
  getImageById,
  deleteImage,
  processImage,
  getProcessedImages,
  getDownloadUrl,
  getProcessedDownloadUrl,
  getRawImage,
} from '../controllers/imageController.js';
import { protect } from '../middleware/auth.js';
import {
  validateUploadRequest,
  validateProcessingOptions,
} from '../middleware/validate.js';

const router = express.Router();

// Public/Raw utility route
router.get('/raw', getRawImage);

// Direct upload fallback endpoint
router.put('/direct-upload', directUpload);
router.post('/direct-upload', directUpload);

// Protected routes
router.use(protect);

router.post('/presign', validateUploadRequest, presignUpload);
router.post('/confirm-upload', confirmUpload);
router.get('/', getImages);
router.get('/:id', getImageById);
router.delete('/:id', deleteImage);

// Processing routes
router.post('/:id/process', validateProcessingOptions, processImage);
router.get('/:id/processed', getProcessedImages);

// Download routes
router.get('/:id/download', getDownloadUrl);
router.get('/processed/:processedId/download', getProcessedDownloadUrl);

export default router;

