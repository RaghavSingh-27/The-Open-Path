import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchReportById,
  fetchReports,
  submitReport,
  voteOnReport,
} from '../api/reports';

export function useReports(filters = {}) {
  return useQuery({
    queryKey: ['reports', filters],
    queryFn: () => fetchReports(filters),
    staleTime: 30 * 1000,
  });
}

export function useReportDetails(reportId) {
  return useQuery({
    queryKey: ['report', reportId],
    queryFn: () => fetchReportById(reportId),
    enabled: Boolean(reportId),
  });
}

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
  });
}

export function useVoteReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: voteOnReport,
    onSuccess: (updatedReport, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.reportId] });
      queryClient.invalidateQueries({ queryKey: ['pathways'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      if (updatedReport?._id) {
        queryClient.setQueryData(['report', updatedReport._id], updatedReport);
      }
    },
  });
}
