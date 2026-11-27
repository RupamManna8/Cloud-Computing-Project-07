import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import sharp from 'sharp';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import app from '../src/server.js';
import User from '../src/models/User.js';
import Image from '../src/models/Image.js';
import ProcessedImage from '../src/models/ProcessedImage.js';

describe('PixelForge End-to-End API Integration Suite', () => {
  let serverInstance;
  let port;
  let baseUrl;
  let authToken;
  let testUserId;
  let createdImageId;

  before(async () => {
    // Start test server on random high port
    port = 5099;
    baseUrl = `http://localhost:${port}`;
    serverInstance = app.listen(port);

    // Wait for mongo connection to be fully ready
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pixelforge');
    }
    // Ensure connected state
    while (mongoose.connection.readyState !== 1) {
      await new Promise((r) => setTimeout(r, 50));
    }
  });

  after(async () => {
    // Clean up test data
    if (testUserId) {
      await ProcessedImage.deleteMany({ userId: testUserId });
      await Image.deleteMany({ userId: testUserId });
      await User.deleteOne({ _id: testUserId });
    }
    serverInstance.close();
    await mongoose.disconnect();
  });

  test('GET /api/health returns operational status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.status, 'ok');
    assert.strictEqual(body.database.connected, true);
    assert.ok(body.database.name);
    assert.ok(body.database.odm);
    assert.strictEqual(body.storage.provider, 'Amazon S3');
    assert.ok(body.engine.sharpVersion);
  });

  test('POST /api/auth/register creates user and returns JWT token', async () => {
    const email = `e2e_${Date.now()}@pixelforge.test`;
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Pixel Tester',
        email,
        password: 'password123',
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
    assert.strictEqual(body.user.email, email);

    authToken = body.token;
    testUserId = body.user.id;
  });

  test('POST /api/auth/login authenticates with valid credentials', async () => {
    const user = await User.findById(testUserId);
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: user.email,
        password: 'password123',
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
  });

  test('GET /api/auth/me returns authenticated user and storage stats', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.id, testUserId);
    assert.strictEqual(typeof body.stats.totalStorageBytes, 'number');
    assert.strictEqual(body.user.preferences.defaultFormat, 'webp');
  });

  test('PUT /api/auth/profile updates user name and email', async () => {
    const updatedEmail = `updated_${Date.now()}@pixelforge.test`;
    const res = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        name: 'Updated Pixel Tester',
        email: updatedEmail,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.name, 'Updated Pixel Tester');
    assert.strictEqual(body.user.email, updatedEmail);
    if (body.token) authToken = body.token;
  });

  test('PUT /api/auth/preferences persists studio and storage preferences', async () => {
    const res = await fetch(`${baseUrl}/api/auth/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        defaultFormat: 'jpeg',
        defaultQuality: 90,
        defaultFit: 'contain',
        maintainAspectRatio: false,
        presignExpirySeconds: 900,
        storageQuotaMb: 250,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.preferences.defaultFormat, 'jpeg');
    assert.strictEqual(body.user.preferences.defaultQuality, 90);
    assert.strictEqual(body.user.preferences.defaultFit, 'contain');
    assert.strictEqual(body.user.preferences.maintainAspectRatio, false);
    assert.strictEqual(body.user.preferences.presignExpirySeconds, 900);
    assert.strictEqual(body.user.preferences.storageQuotaMb, 250);
  });

  test('PUT /api/auth/password validates current password and updates password', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword456',
      }),
    });
    assert.strictEqual(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        currentPassword: 'password123',
        newPassword: 'newpassword456',
      }),
    });
    assert.strictEqual(okRes.status, 200);

    const user = await User.findById(testUserId).select('+password');
    assert.strictEqual(await user.comparePassword('newpassword456'), true);
  });

  test('POST /api/images/presign generates S3 key and registers pending image', async () => {
    const res = await fetch(`${baseUrl}/api/images/presign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        filename: 'landscape.png',
        format: 'png',
        size: 50000,
      }),
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.data.imageId);
    assert.ok(body.data.uploadUrl);
    assert.ok(body.data.key.includes('users/'));

    createdImageId = body.data.imageId;

    // Create a real PNG image buffer to upload
    const testBuffer = await sharp({
      create: {
        width: 400,
        height: 300,
        channels: 4,
        background: { r: 255, g: 107, b: 53, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    // Upload to direct upload stream endpoint
    const uploadRes = await fetch(`${baseUrl}/api/images/direct-upload?key=${encodeURIComponent(body.data.key)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: testBuffer,
    });
    assert.strictEqual(uploadRes.status, 200);

    // Confirm upload
    const confirmRes = await fetch(`${baseUrl}/api/images/confirm-upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        imageId: createdImageId,
        key: body.data.key,
        width: 400,
        height: 300,
      }),
    });

    assert.strictEqual(confirmRes.status, 200);
    const confirmBody = await confirmRes.json();
    assert.strictEqual(confirmBody.data.status, 'uploaded');
    assert.strictEqual(confirmBody.data.originalWidth, 400);
    assert.strictEqual(confirmBody.data.originalHeight, 300);
  });

  test('GET /api/images lists uploaded images for current user', async () => {
    const res = await fetch(`${baseUrl}/api/images`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.data.length >= 1);
    assert.strictEqual(body.data[0]._id, createdImageId);
  });

  test('POST /api/images/:id/process transforms image with Sharp and saves variant', async () => {
    const res = await fetch(`${baseUrl}/api/images/${createdImageId}/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        width: 200,
        height: 150,
        format: 'webp',
        quality: 75,
        fit: 'cover',
      }),
    });

    assert.strictEqual(res.status, 201);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.outputFormat, 'webp');
    assert.strictEqual(body.data.width, 200);
    assert.strictEqual(body.data.height, 150);
    assert.ok(body.data.outputSize > 0);
    assert.ok(body.data.previewUrl);
    assert.ok(body.data.downloadUrl);
  });

  test('DELETE /api/images/:id removes image and processed variations', async () => {
    const res = await fetch(`${baseUrl}/api/images/${createdImageId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });

    assert.strictEqual(res.status, 200);

    // Verify removed from database
    const imgCheck = await Image.findById(createdImageId);
    assert.strictEqual(imgCheck, null);

    const procCheck = await ProcessedImage.find({ imageId: createdImageId });
    assert.strictEqual(procCheck.length, 0);
  });
});
