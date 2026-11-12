import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalFilename: {
      type: String,
      required: true,
      trim: true,
    },
    originalKey: {
      type: String,
      required: true,
      trim: true,
    },
    originalFormat: {
      type: String,
      required: true,
      enum: ['jpeg', 'jpg', 'png', 'webp'],
      lowercase: true,
    },
    originalSize: {
      type: Number,
      required: true, // size in bytes
    },
    originalWidth: {
      type: Number,
      default: 0,
    },
    originalHeight: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'uploaded', 'processing', 'completed', 'failed'],
      default: 'uploaded',
    },
    // Optional presigned/cdn url cached temporarily
    previewUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user image lookups by date
imageSchema.index({ userId: 1, createdAt: -1 });

export const Image = mongoose.model('Image', imageSchema);
export default Image;

