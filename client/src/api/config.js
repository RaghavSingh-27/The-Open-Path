/**
 * Frontend runtime configuration.
 * Production builds NEVER silently fall back to mock data.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const USE_MOCKS =
  import.meta.env.DEV === true && import.meta.env.VITE_USE_MOCKS === 'true';

export const AUTH_STORAGE_MODE =
  import.meta.env.VITE_AUTH_STORAGE === 'sessionStorage' ? 'sessionStorage' : 'localStorage';

export const TOKEN_STORAGE_KEY = 'pathable_auth_token';
export const USER_STORAGE_KEY = 'pathable_auth_user';
