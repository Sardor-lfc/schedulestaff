// Response helper utility functions

class ResponseHelper {
  // Success response
  static success(res, data, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  }

  // Error response
  static error(res, message = 'Internal Server Error', statusCode = 500, errors = null) {
    const response = {
      success: false,
      message
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }

  // Validation error response
  static validationError(res, errors) {
    return this.error(res, 'Validation failed', 400, errors);
  }

  // Not found response
  static notFound(res, resource = 'Resource') {
    return this.error(res, `${resource} not found`, 404);
  }

  // Unauthorized response
  static unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, 401);
  }

  // Forbidden response
  static forbidden(res, message = 'Forbidden') {
    return this.error(res, message, 403);
  }

  // Created response
  static created(res, data, message = 'Created successfully') {
    return this.success(res, data, message, 201);
  }

  // No content response
  static noContent(res) {
    return res.status(204).send();
  }

  // Paginated response
  static paginated(res, data, pagination, message = 'Success') {
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: Math.ceil(pagination.total / pagination.limit),
        hasNext: pagination.page < Math.ceil(pagination.total / pagination.limit),
        hasPrev: pagination.page > 1
      }
    });
  }

  // Handle async errors
  static catchAsync(fn) {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }

  // Database error handler
  static handleDatabaseError(res, error) {
    console.error('Database error:', error);

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return this.error(res, `A record with this ${field} already exists`, 400);
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return this.validationError(res, errors);
    }

    if (error.name === 'CastError') {
      return this.error(res, 'Invalid ID format', 400);
    }

    return this.error(res);
  }
}

module.exports = ResponseHelper;