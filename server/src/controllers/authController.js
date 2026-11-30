import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Image from '../models/Image.js';
import ProcessedImage from '../models/ProcessedImage.js';

const DEFAULT_PREFERENCES = {
  defaultFormat: 'webp',
  defaultQuality: 80,
  defaultFit: 'cover',
  maintainAspectRatio: true,
  presignExpirySeconds: 300,
  storageQuotaMb: 50,
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  preferences: {
    ...DEFAULT_PREFERENCES,
    ...(user.preferences?.toObject ? user.preferences.toObject() : user.preferences || {}),
  },
});

// Helper to sign JWT and set cookie
const sendTokenResponse = (user, statusCode, res) => {
  const secret = process.env.JWT_SECRET || 'pixelforge_secret_key_change_in_production';
  const token = jwt.sign({ id: user._id, email: user.email }, secret, {
    expiresIn: '7d',
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: isProduction || true, // Must be true for sameSite: 'none' across HTTPS domains
    sameSite: 'none',
  };

  res.status(statusCode).cookie('token', token, cookieOptions).json({
    success: true,
    token,
    user: formatUser(user),
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Login user & return JWT token in cookie
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Check for user and include password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user & clear cookie
 */
export const logout = (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
    secure: true,
    sameSite: 'none',
  });

  res.status(200).json({
    success: true,
    message: 'Successfully logged out.',
  });
};

/**
 * @route   GET /api/auth/me
 * @desc    Get currently logged in user profile & storage stats
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Aggregate user storage statistics
    const imageCount = await Image.countDocuments({ userId: user._id });
    const processedCount = await ProcessedImage.countDocuments({ userId: user._id });

    const originalStats = await Image.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, totalOriginalBytes: { $sum: '$originalSize' } } },
    ]);

    const processedStats = await ProcessedImage.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, totalProcessedBytes: { $sum: '$outputSize' } } },
    ]);

    const totalOriginalBytes = originalStats[0]?.totalOriginalBytes || 0;
    const totalProcessedBytes = processedStats[0]?.totalProcessedBytes || 0;
    const totalStorageBytes = totalOriginalBytes + totalProcessedBytes;

    res.status(200).json({
      success: true,
      user: formatUser(user),
      stats: {
        imageCount,
        processedCount,
        totalOriginalBytes,
        totalProcessedBytes,
        totalStorageBytes,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user full name and email address
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.',
      });
    }

    if (name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot exceed 50 characters.',
      });
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (normalizedEmail !== user.email) {
      const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }
      user.email = normalizedEmail;
    }

    user.name = name.trim();
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/password
 * @desc    Change authenticated user password
 */
export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/preferences
 * @desc    Update user processing and cloud storage preferences
 */
export const updatePreferences = async (req, res, next) => {
  try {
    const {
      defaultFormat,
      defaultQuality,
      defaultFit,
      maintainAspectRatio,
      presignExpirySeconds,
      storageQuotaMb,
    } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const currentPrefs = {
      ...DEFAULT_PREFERENCES,
      ...(user.preferences?.toObject ? user.preferences.toObject() : user.preferences || {}),
    };

    if (defaultFormat !== undefined) {
      const normalized = String(defaultFormat).toLowerCase() === 'jpg' ? 'jpeg' : String(defaultFormat).toLowerCase();
      if (!['webp', 'jpeg', 'png'].includes(normalized)) {
        return res.status(400).json({
          success: false,
          message: 'Default format must be webp, jpeg, or png.',
        });
      }
      currentPrefs.defaultFormat = normalized;
    }

    if (defaultQuality !== undefined) {
      const q = Number(defaultQuality);
      if (Number.isNaN(q) || q < 10 || q > 100) {
        return res.status(400).json({
          success: false,
          message: 'Default quality must be between 10 and 100.',
        });
      }
      currentPrefs.defaultQuality = Math.round(q);
    }

    if (defaultFit !== undefined) {
      if (!['cover', 'contain', 'inside', 'fill'].includes(defaultFit)) {
        return res.status(400).json({
          success: false,
          message: 'Default fit mode must be cover, contain, inside, or fill.',
        });
      }
      currentPrefs.defaultFit = defaultFit;
    }

    if (maintainAspectRatio !== undefined) {
      currentPrefs.maintainAspectRatio = Boolean(maintainAspectRatio);
    }

    if (presignExpirySeconds !== undefined) {
      const ttl = Number(presignExpirySeconds);
      if (Number.isNaN(ttl) || ttl < 60 || ttl > 3600) {
        return res.status(400).json({
          success: false,
          message: 'Presigned URL TTL must be between 60 and 3600 seconds.',
        });
      }
      currentPrefs.presignExpirySeconds = Math.round(ttl);
    }

    if (storageQuotaMb !== undefined) {
      const quota = Number(storageQuotaMb);
      if (Number.isNaN(quota) || quota < 10 || quota > 10240) {
        return res.status(400).json({
          success: false,
          message: 'Storage quota must be between 10 MB and 10240 MB.',
        });
      }
      currentPrefs.storageQuotaMb = Math.round(quota);
    }

    user.preferences = currentPrefs;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Preferences updated successfully.',
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

