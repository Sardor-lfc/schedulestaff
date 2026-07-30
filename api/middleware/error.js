const multer = require('multer');
const { NODE_ENV } = require('../config/constants');

const isDev = NODE_ENV === 'development';

// has to match how the cookie was set or the browser keeps the old one
const clearTokenOpts = {
  httpOnly: true,
  secure: NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/'
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    console.error('Headers already sent, cannot send error response:', err);
    return next(err);
  }

  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      error: Object.values(err.errors || {}).map(val => val.message)
    });
  }

  // bad ObjectId, so a 400 not a 500. the real message names our model and field.
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier' });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    res.clearCookie('token', clearTokenOpts);
    return res.status(401).json({
      message: 'Invalid token',
      error: isDev ? err.message : undefined
    });
  }

  // upload errors, otherwise a too-big file comes back as "Something broke!"
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'That file is too large (5MB maximum)'
      : 'Upload rejected';
    return res.status(400).json({ message, error: err.code });
  }

  if (err.code === 11000) {
    // keyPattern isn't always set, and Object.keys(undefined) throws in here
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'value';
    return res.status(400).json({
      message: `Duplicate ${field}`,
      error: `A record with this ${field} already exists`
    });
  }

  res.status(500).json({
    message: 'Something broke!',
    error: isDev ? err.message : undefined
  });
};

// don't echo the path back, it just tells a scanner which routes are real
const notFound = (req, res, next) => {
  res.status(404).json({ message: 'Route not found' });
};

module.exports = {
  errorHandler,
  notFound
};
