import api, { API_BASE_URL } from './api.js';
import axios from 'axios';

export const presignUpload = async ({ filename, format, size }) => {
  const response = await api.post('/images/presign', { filename, format, size });
  return response.data.data;
};

export const uploadFileToS3 = async (uploadUrl, file, isDirectS3, key, onProgress) => {
  // Try uploading directly to S3 or fallback
  try {
    if (isDirectS3 && uploadUrl.startsWith('http')) {
      await axios.put(uploadUrl, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percent);
          }
        },
      });
      return { success: true };
    } else {
      // Direct stream upload via backend API fallback
      const directUrl = `${API_BASE_URL}/images/direct-upload?key=${encodeURIComponent(key)}`;
      await axios.put(directUrl, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percent);
          }
        },
      });
      return { success: true };
    }
  } catch (error) {
    // If S3 direct upload fails due to CORS or IAM, seamlessly retry via backend direct-upload
    console.warn('Direct S3 upload had an issue; attempting server-side stream fallback:', error.message);
    const fallbackUrl = `${API_BASE_URL}/images/direct-upload?key=${encodeURIComponent(key)}`;
    await axios.put(fallbackUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
    return { success: true, usedFallback: true };
  }
};

export const confirmUpload = async ({ imageId, key, width, height }) => {
  const response = await api.post('/images/confirm-upload', { imageId, key, width, height });
  return response.data.data;
};

export const fetchImages = async ({ search = '', format = 'all' } = {}) => {
  const params = {};
  if (search) params.search = search;
  if (format && format !== 'all') params.format = format;
  const response = await api.get('/images', { params });
  return response.data.data;
};

export const fetchImageById = async (id) => {
  const response = await api.get(`/images/${id}`);
  return response.data.data;
};

export const processImage = async (id, options) => {
  const response = await api.post(`/images/${id}/process`, options);
  return response.data.data;
};

export const fetchProcessedVariants = async (id) => {
  const response = await api.get(`/images/${id}/processed`);
  return response.data.data;
};

export const deleteImage = async (id) => {
  const response = await api.delete(`/images/${id}`);
  return response.data;
};

export const fetchDownloadUrl = async (id) => {
  const response = await api.get(`/images/${id}/download`);
  return response.data;
};

export const fetchProcessedDownloadUrl = async (processedId) => {
  const response = await api.get(`/images/processed/${processedId}/download`);
  return response.data;
};

