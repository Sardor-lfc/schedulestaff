const mongoose = require('mongoose');
require('dotenv').config();

const connectDatabase = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      family: 4 // Use IPv4, skip trying IPv6
    });

    console.log('Database connected successfully');
  } catch (err) {
    console.error('Database connection error:', err);
    console.log('Please ensure MongoDB is running and check your connection string');
    process.exit(1);
  }
};

module.exports = connectDatabase;