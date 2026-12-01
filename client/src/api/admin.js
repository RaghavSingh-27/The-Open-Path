import { apiClient, getStoredToken } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrap(response) {
  return response.data?.data ?? response.data;
}

export async function fetchAdminStats() {
  if (USE_MOCKS) {
    return mockApi.getAdminStats(getStoredToken());
  }
  const res = await apiClient.get('/api/admin/stats');
  return unwrap(res);
}

export async function updateReportStatusByAdmin({ reportId, status, adminNote }) {
  if (USE_MOCKS) {
    return mockApi.adminUpdateReportStatus(reportId, { status, adminNote }, getStoredToken());
  }
  const res = await apiClient.patch(`/api/admin/reports/${reportId}`, { status, adminNote });
  return unwrap(res);
}

export async function createAdminPathway(payload) {
  if (USE_MOCKS) {
    return mockApi.createPathway(payload);
  }
  const res = await apiClient.post('/api/admin/pathways', payload);
  return unwrap(res);
}

export async function updateAdminPathway({ id, payload }) {
  if (USE_MOCKS) {
    return mockApi.updatePathway(id, payload);
  }
  const res = await apiClient.put(`/api/admin/pathways/${id}`, payload);
  return unwrap(res);
}

export async function deleteAdminPathway(id) {
  if (USE_MOCKS) {
    return mockApi.deletePathway(id);
  }
  const res = await apiClient.delete(`/api/admin/pathways/${id}`);
  return unwrap(res);
}

export async function createAdminPlace(payload) {
  if (USE_MOCKS) {
    return mockApi.createPlace(payload);
  }
  const body = {
    name: payload.name,
    code: payload.code,
    type: payload.type,
    isSearchable: payload.isSearchable,
    location: {
      type: 'Point',
      coordinates: [Number(payload.longitude), Number(payload.latitude)],
    },
    accessibility: {
      stepFreeEntrance: Boolean(payload.stepFreeEntrance),
      hasLift: Boolean(payload.hasLift),
      accessibleToilet: Boolean(payload.accessibleToilet),
      notes: payload.notes || '',
    },
  };
  const res = await apiClient.post('/api/admin/places', body);
  return unwrap(res);
}

export async function updateAdminPlace({ id, payload }) {
  if (USE_MOCKS) {
    return mockApi.updatePlace(id, payload);
  }
  const body = {
    name: payload.name,
    code: payload.code,
    type: payload.type,
    isSearchable: payload.isSearchable,
    location: {
      type: 'Point',
      coordinates: [Number(payload.longitude), Number(payload.latitude)],
    },
    accessibility: {
      stepFreeEntrance: Boolean(payload.stepFreeEntrance),
      hasLift: Boolean(payload.hasLift),
      accessibleToilet: Boolean(payload.accessibleToilet),
      notes: payload.notes || '',
    },
  };
  const res = await apiClient.put(`/api/admin/places/${id}`, body);
  return unwrap(res);
}

export async function deleteAdminPlace(id) {
  if (USE_MOCKS) {
    return mockApi.deletePlace(id);
  }
  const res = await apiClient.delete(`/api/admin/places/${id}`);
  return unwrap(res);
}
