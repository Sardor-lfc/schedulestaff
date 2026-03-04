const mongoose = require('mongoose');

const connectDatabase = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      family: 4
    });
  } catch (err) {
    console.error('❌ Database connection error:', err);
    console.log('Please ensure MongoDB is running and check your connection string');
    process.exit(1);
  }
};

module.exports = { connectDatabase };