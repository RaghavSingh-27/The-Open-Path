import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} was not found.`));
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected server error occurred.';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    status = 400;
    code = 'INVALID_ID';
    message = `Invalid identifier provided for ${err.path || 'resource'}.`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Request data failed validation.';
    details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    status = 409;
    code = 'DUPLICATE_RESOURCE';
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes('email')) {
      code = 'EMAIL_EXISTS';
      message = 'An account with this email already exists.';
    } else if (fields.includes('report') && fields.includes('user')) {
      code = 'DUPLICATE_VOTE';
      message = 'You have already voted on this report.';
    } else {
      message = `Duplicate value for ${fields.join(', ') || 'unique field'}.`;
    }
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      code = 'FILE_TOO_LARGE';
      message = 'Uploaded image exceeds the maximum allowed file size.';
    } else {
      code = 'UPLOAD_ERROR';
      message = err.message || 'Invalid file upload.';
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    code = 'UNAUTHORIZED';
    message = 'Your session is invalid or has expired. Please sign in again.';
  }

  if (status >= 500 && env.NODE_ENV === 'production') {
    message = 'An unexpected server error occurred.';
    details = null;
  }

  const payload = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  };

  if (env.NODE_ENV === 'development' && status >= 500 && err.stack) {
    payload.error.stack = err.stack;
  }

  res.status(status).json(payload);
}
