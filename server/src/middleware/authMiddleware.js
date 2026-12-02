import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  return token || null;
}

export async function authMiddleware(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication token is required.'));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    const userId = decoded.sub || decoded.id;
    if (!userId) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Invalid authentication token.'));
    }

    const user = await User.findById(userId);
    if (!user) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Account no longer exists.'));
    }

    req.user = user;
    req.auth = { id: String(user._id), role: user.role };
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function optionalAuthMiddleware(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      req.auth = null;
      return next();
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    const userId = decoded.sub || decoded.id;
    if (!userId) {
      req.user = null;
      req.auth = null;
      return next();
    }

    const user = await User.findById(userId);
    if (user) {
      req.user = user;
      req.auth = { id: String(user._id), role: user.role };
    } else {
      req.user = null;
      req.auth = null;
    }
    return next();
  } catch {
    // Invalid/expired optional token treats caller as guest rather than blocking public reads
    req.user = null;
    req.auth = null;
    return next();
  }
}
