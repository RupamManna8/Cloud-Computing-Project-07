import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please provide a valid email address',
      ],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password by default in queries
    },
    preferences: {
      defaultFormat: {
        type: String,
        enum: ['webp', 'jpeg', 'png'],
        default: 'webp',
      },
      defaultQuality: {
        type: Number,
        min: 10,
        max: 100,
        default: 80,
      },
      defaultFit: {
        type: String,
        enum: ['cover', 'contain', 'inside', 'fill'],
        default: 'cover',
      },
      maintainAspectRatio: {
        type: Boolean,
        default: true,
      },
      presignExpirySeconds: {
        type: Number,
        min: 60,
        max: 3600,
        default: 300,
      },
      storageQuotaMb: {
        type: Number,
        min: 10,
        max: 10240,
        default: 50,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);
export default User;

