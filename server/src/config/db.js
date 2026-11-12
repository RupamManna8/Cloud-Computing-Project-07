import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI //|| 'mongodb://localhost:27017/pixelforge';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(` MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(` MongoDB Connection Error: ${error.message}`);
    // Don't kill process immediately, allows retrying or offline dev
    return null;
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn(' MongoDB connection lost. Reconnecting...');
});

mongoose.connection.on('error', (err) => {
  console.error(' MongoDB connection event error:', err);
});

