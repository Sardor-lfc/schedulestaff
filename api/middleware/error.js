// Global error handling middleware
const errorHandler = (err, req, res, next) => {
  // Check if headers already sent
  if (res.headersSent) {
    console.error('Headers already sent, cannot send error response:', err);
    return next(err);
  }

  console.error(err.stack);

  // Handle different types of errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      error: Object.values(err.errors).map(val => val.message)
    });
  }

  if (err.name === 'JsonWebTokenError') {
    res.clearCookie('token');
    return res.status(401).json({
      message: 'Invalid token',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      message: `Duplicate ${field}`,
      error: `A record with this ${field} already exists`
    });
  }

  // Default error
  res.status(500).json({
    message: 'Something broke!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

// 404 handler
const notFound = (req, res, next) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.originalUrl
  });
};

module.exports = {
  errorHandler,
  notFound
};