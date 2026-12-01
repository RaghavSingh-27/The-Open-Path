import { apiClient } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrapList(response) {
  const payload = response.data?.data ?? response.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.pathways)) return payload.pathways;
  return [];
}

export async function fetchPathways() {
  if (USE_MOCKS) {
    return mockApi.getPathways();
  }
  const res = await apiClient.get('/api/pathways');
  return unwrapList(res);
}
