import { apiClient } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrap(response) {
  return response.data?.data ?? response.data;
}

export async function calculateAccessibleRoute({ fromId, toId, fromCoords, toCoords, profile }) {
  if (USE_MOCKS) {
    return mockApi.findRoute({ fromId, toId, fromCoords, toCoords, profile });
  }
  const res = await apiClient.post('/api/route', {
    fromId,
    toId,
    fromCoords,
    toCoords,
    profile,
  });
  return unwrap(res);
}
