import { ApiError } from '../utils/ApiError.js';
import { removeUploadedFileSafe } from './uploadMiddleware.js';

/**
 * Strip keys beginning with '$' or containing '.' to protect against MongoDB
 * operator injection without mutating read-only getters.
 */
function stripUnsafeKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleaned[key] = stripUnsafeKeys(val);
    }
    return cleaned;
  }
  return value;
}

export function sanitizeInputs(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripUnsafeKeys(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripUnsafeKeys(req.params);
  }
  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete req.query[key];
      } else {
        req.query[key] = stripUnsafeKeys(req.query[key]);
      }
    }
  }
  next();
}

export function validate(schema, source = 'body') {
  return function validationMiddleware(req, _res, next) {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      if (req.file?.path) {
        removeUploadedFileSafe(req.file.path);
      }
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(
        new ApiError(
          400,
          'VALIDATION_ERROR',
          details[0]?.message || 'Invalid request input.',
          details
        )
      );
    }
    req[source] = result.data;
    return next();
  };
}
