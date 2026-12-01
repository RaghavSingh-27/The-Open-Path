import { apiClient, getStoredToken } from './client';
import { USE_MOCKS } from './config';
import { mockApi } from './mockAdapter';

function unwrap(response) {
  return response.data?.data ?? response.data;
}

export async function fetchReports(filters = {}) {
  if (USE_MOCKS) {
    return mockApi.getReports(filters, getStoredToken());
  }
  const params = {};
  if (filters.status && filters.status !== 'all') params.status = filters.status;
  if (filters.category && filters.category !== 'all') params.category = filters.category;
  if (filters.mine) params.mine = true;
  if (filters.search) params.search = filters.search;

  const res = await apiClient.get('/api/reports', { params });
  const payload = unwrap(res);
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.reports)) return payload.reports;
  return [];
}

export async function fetchReportById(id) {
  if (USE_MOCKS) {
    return mockApi.getReportById(id);
  }
  const res = await apiClient.get(`/api/reports/${id}`);
  const payload = unwrap(res);
  return payload?.report ?? payload;
}

/**
 * Submit a new barrier report using multipart/form-data.
 * @param {FormData} formData
 */
export async function submitReport(formData) {
  if (USE_MOCKS) {
    return mockApi.createReport(formData, getStoredToken());
  }
  const res = await apiClient.post('/api/reports', formData);
  const payload = unwrap(res);
  return payload?.report ?? payload;
}

export async function voteOnReport({ reportId, type }) {
  if (USE_MOCKS) {
    return mockApi.voteReport(reportId, type, getStoredToken());
  }
  const res = await apiClient.post(`/api/reports/${reportId}/vote`, { type });
  const payload = unwrap(res);
  return payload?.report ?? payload;
}
