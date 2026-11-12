import mongoose from 'mongoose';

const processedImageSchema = new mongoose.Schema(
  {
    imageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Image',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    outputKey: {
      type: String,
      required: true,
      trim: true,
    },
    outputFormat: {
      type: String,
      required: true,
      enum: ['jpeg', 'jpg', 'png', 'webp'],
      lowercase: true,
    },
    outputSize: {
      type: Number,
      required: true, // size in bytes
    },
    width: {
      type: Number,
      required: true,
    },
    height: {
      type: Number,
      required: true,
    },
    quality: {
      type: Number,
      required: true,
      min: 10,
      max: 100,
    },
    compressionPercentage: {
      type: Number,
      required: true, // e.g. 45.2%
    },
    processingDuration: {
      type: Number,
      required: true, // duration in milliseconds
    },
    options: {
      fit: { type: String, default: 'cover' },
      maintainAspectRatio: { type: Boolean, default: true },
      resizeApplied: { type: Boolean, default: false },
    },
    previewUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user query speed
processedImageSchema.index({ userId: 1, imageId: 1, createdAt: -1 });

export const ProcessedImage = mongoose.model('ProcessedImage', processedImageSchema);
export default ProcessedImage;

