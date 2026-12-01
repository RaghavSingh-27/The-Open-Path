import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/PageHeader';
import { AdminStats } from '../components/admin/AdminStats';
import { ReportQueue } from '../components/admin/ReportQueue';
import { PathwayManagement } from '../components/admin/PathwayManagement';
import { PlaceManagement } from '../components/admin/PlaceManagement';
import { AnalyticsCharts } from '../components/admin/AnalyticsCharts';
import { Loader } from '../components/common/Loader';
import { ErrorState } from '../components/common/ErrorState';
import {
  createAdminPathway,
  createAdminPlace,
  deleteAdminPathway,
  deleteAdminPlace,
  fetchAdminStats,
  updateAdminPathway,
  updateAdminPlace,
  updateReportStatusByAdmin,
} from '../api/admin';
import { usePathways, usePlaces } from '../hooks/usePlaces';
import { useReports } from '../hooks/useReports';

const TABS = [
  { id: 'reports', label: 'Report Queue' },
  { id: 'pathways', label: 'Pathways' },
  { id: 'places', label: 'Places' },
  { id: 'analytics', label: 'Analytics' },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('reports');
  const queryClient = useQueryClient();

  const statsQuery = useQuery({
    queryKey: ['admin-stats'],
    queryFn: fetchAdminStats,
  });
  const reportsQuery = useReports();
  const pathwaysQuery = usePathways();
  const placesQuery = usePlaces();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    queryClient.invalidateQueries({ queryKey: ['reports'] });
    queryClient.invalidateQueries({ queryKey: ['pathways'] });
    queryClient.invalidateQueries({ queryKey: ['places'] });
  };

  const reportStatusMutation = useMutation({
    mutationFn: updateReportStatusByAdmin,
    onSuccess: () => {
      invalidateAll();
      toast.success('Report status updated.');
    },
    onError: (err) => toast.error(err.message || 'Failed to update report status.'),
  });

  const createPathwayMutation = useMutation({
    mutationFn: createAdminPathway,
    onSuccess: () => {
      invalidateAll();
      toast.success('Pathway created.');
    },
    onError: (err) => toast.error(err.message || 'Failed to create pathway.'),
  });

  const updatePathwayMutation = useMutation({
    mutationFn: updateAdminPathway,
    onSuccess: () => {
      invalidateAll();
      toast.success('Pathway updated.');
    },
    onError: (err) => toast.error(err.message || 'Failed to update pathway.'),
  });

  const deletePathwayMutation = useMutation({
    mutationFn: deleteAdminPathway,
    onSuccess: () => {
      invalidateAll();
      toast.success('Pathway deleted.');
    },
    onError: (err) => toast.error(err.message || 'Failed to delete pathway.'),
  });

  const createPlaceMutation = useMutation({
    mutationFn: createAdminPlace,
    onSuccess: () => {
      invalidateAll();
      toast.success('Campus place created.');
    },
    onError: (err) => toast.error(err.message || 'Failed to create place.'),
  });

  const updatePlaceMutation = useMutation({
    mutationFn: updateAdminPlace,
    onSuccess: () => {
      invalidateAll();
      toast.success('Campus place updated.');
    },
    onError: (err) => toast.error(err.message || 'Failed to update place.'),
  });

  const deletePlaceMutation = useMutation({
    mutationFn: deleteAdminPlace,
    onSuccess: () => {
      invalidateAll();
      toast.success('Campus place deleted.');
    },
    onError: (err) => toast.error(err.message || 'Failed to delete place.'),
  });

  const isLoading =
    statsQuery.isLoading ||
    reportsQuery.isLoading ||
    pathwaysQuery.isLoading ||
    placesQuery.isLoading;

  const loadError =
    statsQuery.error || reportsQuery.error || pathwaysQuery.error || placesQuery.error;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Administrator Dashboard"
        description="Verify community barrier reports, manage campus pathways and places, and monitor accessibility analytics."
      />

      {isLoading ? (
        <Loader label="Loading administrator dashboard..." fullHeight />
      ) : loadError ? (
        <ErrorState
          title="Could not load admin dashboard"
          message={loadError.message || 'Unable to connect to the server. Please try again.'}
          onRetry={() => {
            statsQuery.refetch();
            reportsQuery.refetch();
            pathwaysQuery.refetch();
            placesQuery.refetch();
          }}
        />
      ) : (
        <>
          <AdminStats summary={statsQuery.data?.summary} />

          <div
            role="tablist"
            aria-label="Admin management sections"
            className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-navy-900 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'reports' && (
            <ReportQueue
              reports={reportsQuery.data || []}
              onUpdateStatus={(payload) => reportStatusMutation.mutateAsync(payload)}
              isUpdating={reportStatusMutation.isPending}
            />
          )}

          {activeTab === 'pathways' && (
            <PathwayManagement
              pathways={pathwaysQuery.data || []}
              places={placesQuery.data || []}
              onCreatePathway={(payload) => createPathwayMutation.mutateAsync(payload)}
              onUpdatePathway={(args) => updatePathwayMutation.mutateAsync(args)}
              onDeletePathway={(id) => deletePathwayMutation.mutateAsync(id)}
              isSaving={
                createPathwayMutation.isPending ||
                updatePathwayMutation.isPending ||
                deletePathwayMutation.isPending
              }
            />
          )}

          {activeTab === 'places' && (
            <PlaceManagement
              places={placesQuery.data || []}
              onCreatePlace={(payload) => createPlaceMutation.mutateAsync(payload)}
              onUpdatePlace={(args) => updatePlaceMutation.mutateAsync(args)}
              onDeletePlace={(id) => deletePlaceMutation.mutateAsync(id)}
              isSaving={
                createPlaceMutation.isPending ||
                updatePlaceMutation.isPending ||
                deletePlaceMutation.isPending
              }
            />
          )}

          {activeTab === 'analytics' && <AnalyticsCharts stats={statsQuery.data} />}
        </>
      )}
    </div>
  );
}
