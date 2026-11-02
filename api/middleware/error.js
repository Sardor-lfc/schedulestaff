const multer = require('multer');
const { NODE_ENV } = require('../config/constants');
const { HttpError, sendError } = require('../utils/httpError');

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

  if (err instanceof HttpError) {
    return sendError(res, err.status, err.message, err.details);
  }

  if (err.name === 'ValidationError') {
    const problems = Object.values(err.errors || {}).map((e) => e.message);
    return sendError(res, 400, 'Validation failed', problems);
  }

  // bad ObjectId. the real message names our model and field.
  if (err.name === 'CastError') {
    return sendError(res, 400, 'Invalid identifier');
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    res.clearCookie('token', clearTokenOpts);
    return sendError(res, 401, 'Invalid token');
  }

  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'That file is too large (5MB maximum)'
      : 'Upload rejected';
    return sendError(res, 400, message);
  }

  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Request body is not valid JSON');
  }

  if (err.type === 'entity.too.large') {
    return sendError(res, 413, 'Request body is too large');
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || err.keyValue || {}).filter((f) => f !== 'userId');
    const field = fields[0] || 'value';
    return sendError(res, 409, `A record with this ${field} already exists`);
  }

  console.error(`${req.method} ${req.originalUrl} failed:`, err);
  sendError(res, 500, 'Something went wrong', isDev ? err.message : undefined);
};

// don't echo the path back, it just tells a scanner which routes are real
const notFound = (req, res) => {
  sendError(res, 404, 'Route not found');
};

module.exports = {
  errorHandler,
  notFound
};
