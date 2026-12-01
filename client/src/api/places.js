import { apiClient } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrapList(response) {
  const payload = response.data?.data ?? response.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.places)) return payload.places;
  return [];
}

export async function fetchPlaces() {
  if (USE_MOCKS) {
    return mockApi.getPlaces();
  }
  const res = await apiClient.get('/api/places');
  return unwrapList(res);
}
