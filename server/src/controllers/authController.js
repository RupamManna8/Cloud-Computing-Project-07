import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Image from '../models/Image.js';
import ProcessedImage from '../models/ProcessedImage.js';

// Helper to sign JWT and set cookie
const sendTokenResponse = (user, statusCode, res) => {
  const secret = process.env.JWT_SECRET || 'pixelforge_secret_key_change_in_production';
  const token = jwt.sign({ id: user._id, email: user.email }, secret, {
    expiresIn: '7d',
  });

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  res.status(statusCode).cookie('token', token, cookieOptions).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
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
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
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

