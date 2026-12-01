import { apiClient } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrap(response) {
  return response.data?.data ?? response.data;
}

export async function registerUser({ name, email, password }) {
  if (USE_MOCKS) {
    return mockApi.register({ name, email, password });
  }
  const res = await apiClient.post('/api/auth/register', { name, email, password });
  return unwrap(res);
}

export async function loginUser({ email, password }) {
  if (USE_MOCKS) {
    return mockApi.login({ email, password });
  }
  const res = await apiClient.post('/api/auth/login', { email, password });
  return unwrap(res);
}
