import { apiClient, getStoredToken } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrap(response) {
  return response.data?.data ?? response.data;
}

export async function fetchCurrentUser() {
  if (USE_MOCKS) {
    return mockApi.getMe(getStoredToken());
  }
  const res = await apiClient.get('/api/users/me');
  const payload = unwrap(res);
  return payload?.user ?? payload;
}

export async function updateMyProfile(profile) {
  if (USE_MOCKS) {
    return mockApi.updateProfile(profile, getStoredToken());
  }
  const res = await apiClient.put('/api/users/me/profile', { profile });
  const payload = unwrap(res);
  return payload?.user ?? payload;
}
