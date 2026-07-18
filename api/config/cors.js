const cors = require('cors');

const corsOptions = {
  origin: function (origin, callback) {
    // no origin header means curl, mobile apps or same-origin, so let it through
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      process.env.CLIENT_URL,
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:4000',
      'https://schedulestaff.vercel.app',
      'https://schedulestaff.onrender.com'
    ].filter(Boolean); // drops CLIENT_URL when it isn't set

    // strip a trailing slash so the match doesn't miss on it
    const normalizedOrigin = origin.replace(/\/$/, '');

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // returning false (not throwing) keeps the response a clean CORS denial
    // instead of a 500
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

module.exports = cors(corsOptions);