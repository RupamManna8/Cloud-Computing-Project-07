import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  HeadObjectCommand,
  HeadBucketCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { s3Client, BUCKET_NAME } from '../config/s3.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_STORAGE_DIR = path.resolve(__dirname, '../../uploads');

// Ensure local storage directory exists for fallback/caching
if (!fs.existsSync(LOCAL_STORAGE_DIR)) {
  fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
}

/**
 * Generate a presigned URL for direct S3 upload from the browser
 */
export const generatePresignedUploadUrl = async (key, contentType, expiresIn = 300) => {
  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return {
      uploadUrl: url,
      key,
      isDirectS3: true,
    };
  } catch (error) {
    console.warn(`[s3Service] Presigned URL generation fallback: ${error.message}`);
    // Return relative API upload path if S3 presigning fails
    return {
      uploadUrl: `/api/images/direct-upload?key=${encodeURIComponent(key)}`,
      key,
      isDirectS3: false,
    };
  }
};

/**
 * Generate a presigned URL for secure download from S3
 */
export const generatePresignedDownloadUrl = async (key, filename, expiresIn = 300) => {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ResponseContentDisposition: `attachment; filename="${filename || path.basename(key)}"`,
    });

    return await getSignedUrl(s3Client, command, { expiresIn });
  } catch (error) {
    console.warn(`[s3Service] Presigned download generation fallback: ${error.message}`);
    return `/api/images/raw?key=${encodeURIComponent(key)}&filename=${encodeURIComponent(filename || '')}`;
  }
};

/**
 * Generate a preview URL for displaying images in the browser
 */
export const generatePreviewUrl = async (key, expiresIn = 3600) => {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });
    return await getSignedUrl(s3Client, command, { expiresIn });
  } catch (error) {
    return `/api/images/raw?key=${encodeURIComponent(key)}`;
  }
};

/**
 * Download an object from S3 as a Buffer
 */
export const getObjectBuffer = async (key) => {
  // First check if cached locally
  const localPath = path.join(LOCAL_STORAGE_DIR, key.replace(/\//g, '_'));
  if (fs.existsSync(localPath)) {
    return fs.readFileSync(localPath);
  }

  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });
    const response = await s3Client.send(command);

    // Convert stream to Buffer
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Cache locally
    try {
      fs.writeFileSync(localPath, buffer);
    } catch (e) {
      // ignore local cache write error
    }

    return buffer;
  } catch (error) {
    // If S3 fails, check local fallback again
    if (fs.existsSync(localPath)) {
      return fs.readFileSync(localPath);
    }
    throw new Error(`Failed to retrieve image from storage (${key}): ${error.message}`);
  }
};

/**
 * Upload a Buffer to S3
 */
export const putObjectBuffer = async (key, buffer, contentType) => {
  // Also store in local cache
  const localPath = path.join(LOCAL_STORAGE_DIR, key.replace(/\//g, '_'));
  try {
    fs.writeFileSync(localPath, buffer);
  } catch (e) {
    // ignore
  }

  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });
    await s3Client.send(command);
    return { success: true, key, s3: true };
  } catch (error) {
    console.warn(`[s3Service] S3 PutObject warning: ${error.message}. Saved to local resilient cache.`);
    return { success: true, key, s3: false, error: error.message };
  }
};

/**
 * Delete an object from S3
 */
export const deleteObject = async (key) => {
  // Remove local cache if present
  const localPath = path.join(LOCAL_STORAGE_DIR, key.replace(/\//g, '_'));
  if (fs.existsSync(localPath)) {
    try {
      fs.unlinkSync(localPath);
    } catch (e) {}
  }

  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });
    await s3Client.send(command);
    return true;
  } catch (error) {
    console.warn(`[s3Service] DeleteObject warning for ${key}: ${error.message}`);
    return false;
  }
};

/**
 * Check S3 bucket connectivity and configuration status
 */
export const checkS3Health = async () => {
  const hasCredentials = Boolean(
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
  );
  if (!hasCredentials) {
    return {
      status: 'local-fallback',
      connected: false,
      configured: false,
      message: 'AWS credentials not configured; using resilient local cache',
    };
  }

  try {
    await s3Client.send(
      new HeadBucketCommand({ Bucket: BUCKET_NAME }),
      { abortSignal: AbortSignal.timeout(2500) }
    );
    return {
      status: 'active',
      connected: true,
      configured: true,
      message: 'Connected to Amazon S3',
    };
  } catch (error) {
    return {
      status: 'degraded',
      connected: false,
      configured: true,
      message: error.message,
    };
  }
};

