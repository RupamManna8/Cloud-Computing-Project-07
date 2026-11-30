import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import sharp from 'sharp';
import dns from 'dns';

import { connectDB } from './config/db.js';
import { BUCKET_NAME, AWS_REGION } from './config/s3.js';
import { checkS3Health } from './services/s3Service.js';
import authRoutes from './routes/authRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

try {
  dns.setDefaultResultOrder('ipv4first');
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // ignore
}

// Resolve environment variables from root directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Connect Database
connectDB();

// 1. CORS Configuration (MUST BE APPLIED BEFORE HELMET & ALL ROUTES)
const allowedOrigins = [
  CLIENT_URL?.replace(/\/$/, ''),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://cloud-computing-project-07.vercel.app',
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. mobile apps, curl, Postman, server-to-server)
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.replace(/\/$/, '');

    // Allow known origins, any vercel preview deployment, or any localhost
    if (
      allowedOrigins.includes(cleanOrigin) ||
      /\.vercel\.app$/.test(cleanOrigin) ||
      /^http:\/\/localhost(:\d+)?$/.test(cleanOrigin) ||
      /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(cleanOrigin) ||
      /^http:\/\/192\.168\.\d+\.\d+(:\d+)?$/.test(cleanOrigin) ||
      /^http:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/.test(cleanOrigin) ||
      process.env.NODE_ENV !== 'production'
    ) {
      return callback(null, true);
    }

    // Dynamic fallback so valid client requests are never rejected by CORS
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
    'Cache-Control',
    'Pragma',
  ],
  exposedHeaders: ['Content-Disposition', 'Content-Type', 'X-Total-Count', 'ETag'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// 2. Helmet - Relaxed for cross-origin APIs & image rendering
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(morgan('dev'));
app.use(cookieParser());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Health Check Endpoint
app.get('/api/health', async (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const s3Health = await checkS3Health();
  const dbHost = mongoose.connection.host
    ? `${mongoose.connection.host}${mongoose.connection.port ? `:${mongoose.connection.port}` : ''}`
    : 'Not connected';

  res.status(200).json({
    status: 'ok',
    service: 'PixelForge API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatusMap[dbState] || 'unknown',
      connected: dbState === 1,
      name: mongoose.connection.name || 'N/A',
      host: dbHost,
      odm: `Mongoose ${mongoose.version}`,
    },
    storage: {
      provider: 'Amazon S3',
      bucket: BUCKET_NAME,
      region: AWS_REGION,
      status: s3Health.status,
      connected: s3Health.connected,
      configured: s3Health.configured,
      message: s3Health.message,
    },
    engine: {
      library: 'Sharp',
      sharpVersion: sharp.versions?.sharp || '0.33',
      libvipsVersion: sharp.versions?.vips || null,
      nodeVersion: process.version,
    },
    uptimeSeconds: Math.floor(process.uptime()),
    nodeVersion: process.version,
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);

// 404 Handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Error Middleware
app.use(errorHandler);

// Start Server only if executed directly
let server;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server = app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(` PixelForge Backend Server Running`);
    console.log(` Port: ${PORT}`);
    console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(` S3 Bucket: ${BUCKET_NAME} (${AWS_REGION})`);
    console.log(` Health Check: http://localhost:${PORT}/api/health`);
    console.log(`========================================`);
  });
}

export { server };
export default app;
