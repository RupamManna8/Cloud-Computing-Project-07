import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import sharp from 'sharp';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { processImageBuffer, getImageMetadata } from '../src/services/imageProcessingService.js';
import User from '../src/models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

describe('PixelForge Core Architecture & Engine Tests', () => {
  before(async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixelforge_test', {
        serverSelectionTimeoutMS: 6000,
      });
    } catch (err) {
      // Fallback to local MongoDB instance if cloud SRV DNS is throttled
      await mongoose.connect('mongodb://127.0.0.1:27017/pixelforge_test', {
        serverSelectionTimeoutMS: 5000,
      });
    }
  });

  after(async () => {
    // Clean up test user
    await User.deleteMany({ email: /test.*@pixelforge\.test/ });
    await mongoose.disconnect();
  });

  test('Database connection is active', () => {
    assert.strictEqual(mongoose.connection.readyState, 1);
  });

  test('User Model hashes password before saving and compares accurately', async () => {
    const testEmail = `test_${Date.now()}@pixelforge.test`;
    const user = await User.create({
      name: 'Test Engineer',
      email: testEmail,
      password: 'password123',
    });

    assert.ok(user._id);
    assert.notStrictEqual(user.password, 'password123'); // must be hashed

    const isValid = await user.comparePassword('password123');
    assert.strictEqual(isValid, true);

    const isInvalid = await user.comparePassword('wrongpassword');
    assert.strictEqual(isInvalid, false);
  });

  test('Sharp Engine: Image creation and metadata extraction', async () => {
    // Generate a 200x200 red PNG image buffer
    const testBuffer = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 3,
        background: { r: 255, g: 107, b: 53 },
      },
    })
      .png()
      .toBuffer();

    const meta = await getImageMetadata(testBuffer);
    assert.strictEqual(meta.width, 200);
    assert.strictEqual(meta.height, 200);
    assert.strictEqual(meta.format, 'png');
    assert.ok(meta.size > 0);
  });

  test('Sharp Engine: Resizing, format conversion to WebP and compression calculation', async () => {
    // Create an initial 800x600 test image
    const initialBuffer = await sharp({
      create: {
        width: 800,
        height: 600,
        channels: 3,
        background: { r: 32, g: 33, b: 31 },
      },
    })
      .jpeg()
      .toBuffer();

    const result = await processImageBuffer(initialBuffer, {
      width: 400,
      height: 300,
      format: 'webp',
      quality: 75,
      fit: 'cover',
      maintainAspectRatio: true,
    });

    assert.strictEqual(result.outputFormat, 'webp');
    assert.strictEqual(result.width, 400);
    assert.strictEqual(result.height, 300);
    assert.strictEqual(result.quality, 75);
    assert.ok(typeof result.compressionPercentage === 'number');
    assert.ok(result.processingDuration >= 0);
    assert.ok(result.buffer.length > 0);
  });

  test('Sharp Engine: Format conversion to JPEG with custom quality', async () => {
    const pngBuffer = await sharp({
      create: {
        width: 300,
        height: 300,
        channels: 4,
        background: { r: 220, g: 215, b: 245, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const result = await processImageBuffer(pngBuffer, {
      format: 'jpeg',
      quality: 60,
    });

    assert.strictEqual(result.outputFormat, 'jpeg');
    assert.strictEqual(result.mimeType, 'image/jpeg');
    assert.ok(result.outputSize > 0);
  });
});

