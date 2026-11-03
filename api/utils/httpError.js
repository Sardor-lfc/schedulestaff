const CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  429: 'TOO_MANY_REQUESTS',
  500: 'INTERNAL_ERROR',
  502: 'BAD_GATEWAY',
  503: 'SERVICE_UNAVAILABLE'
};

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

function errorBody(status, message, details) {
  const error = { code: CODES[status] || 'ERROR', message };
  if (details !== undefined) error.details = details;
  return { error };
}

function sendError(res, status, message, details) {
  return res.status(status).json(errorBody(status, message, details));
}

module.exports = { HttpError, errorBody, sendError };
