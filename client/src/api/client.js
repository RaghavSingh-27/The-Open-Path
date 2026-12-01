import axios from 'axios';
import {
  API_BASE_URL,
  AUTH_STORAGE_MODE,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from './config';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getAuthStorage() {
  if (typeof window === 'undefined') return null;
  return AUTH_STORAGE_MODE === 'sessionStorage' ? window.sessionStorage : window.localStorage;
}

export function getStoredToken() {
  const storage = getAuthStorage();
  return storage ? storage.getItem(TOKEN_STORAGE_KEY) : null;
}

export function setStoredSession(token, user) {
  const storage = getAuthStorage();
  if (!storage) return;
  if (token) {
    storage.setItem(TOKEN_STORAGE_KEY, token);
  }
  if (user) {
    storage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  const storage = getAuthStorage();
  if (!storage) return null;
  const raw = storage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  const storage = getAuthStorage();
  if (!storage) return;
  storage.removeItem(TOKEN_STORAGE_KEY);
  storage.removeItem(USER_STORAGE_KEY);
}

/**
 * Normalize Axios errors into a consistent UI-friendly Error instance.
 */
export function normalizeApiError(error) {
  if (error?.isNormalizedApiError) {
    return error;
  }

  if (!error?.response) {
    const networkErr = new Error('Unable to connect to the server. Please try again.');
    networkErr.status = 0;
    networkErr.code = 'NETWORK_ERROR';
    networkErr.isNormalizedApiError = true;
    return networkErr;
  }

  const { status, data } = error.response;
  const backendMessage =
    data?.error?.message ||
    data?.message ||
    (status === 401
      ? 'Your session has expired. Please sign in again.'
      : status === 403
        ? 'You do not have permission to perform this action.'
        : status === 404
          ? 'The requested resource was not found.'
          : 'An unexpected server error occurred.');

  const normalized = new Error(backendMessage);
  normalized.status = status;
  normalized.code = data?.error?.code || `HTTP_${status}`;
  normalized.details = data?.error?.details || data?.errors || null;
  normalized.isNormalizedApiError = true;
  return normalized;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Let browser/Axios automatically attach the multipart boundary for FormData
    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401 && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    return Promise.reject(normalized);
  }
);
