import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/PageHeader';
import { ReportForm } from '../components/reports/ReportForm';
import { MapView } from '../components/map/MapView';
import { Loader } from '../components/common/Loader';
import { ErrorState } from '../components/common/ErrorState';
import { usePathways, usePlaces } from '../hooks/usePlaces';
import { useCreateReport } from '../hooks/useReports';
import { useGeolocation } from '../hooks/useGeolocation';
import { DEMO_CAMPUS_CENTER } from '../utils/coordinates';

export default function ReportPage() {
  const [searchParams] = useSearchParams();
  const initialPathwayId = searchParams.get('pathwayId') || '';
  const navigate = useNavigate();

  const placesQuery = usePlaces();
  const pathwaysQuery = usePathways();
  const createReportMutation = useCreateReport();
  const geo = useGeolocation();

  const [pinnedLocation, setPinnedLocation] = useState(DEMO_CAMPUS_CENTER);

  const places = useMemo(() => placesQuery.data || [], [placesQuery.data]);
  const pathways = useMemo(() => pathwaysQuery.data || [], [pathwaysQuery.data]);

  useEffect(() => {
    if (initialPathwayId && pathways.length > 0) {
      const target = pathways.find((p) => p._id === initialPathwayId);
      const firstCoord = target?.geometry?.coordinates?.[0];
      if (Array.isArray(firstCoord) && firstCoord.length === 2) {
        setPinnedLocation([firstCoord[1], firstCoord[0]]);
      }
    }
  }, [initialPathwayId, pathways]);

  const handleLocateMe = async () => {
    try {
      const coords = await geo.locate();
      setPinnedLocation(coords);
      toast.success('Report pin updated to your current GPS position.');
    } catch (err) {
      toast.error(err.message || 'Unable to access your current location.');
    }
  };

  const handleSubmitForm = (formData) => {
    createReportMutation.mutate(formData, {
      onSuccess: (created) => {
        toast.success('Accessibility report submitted for community & admin review.');
        navigate(created?._id ? `/reports/${created._id}` : '/reports');
      },
      onError: (err) => {
        toast.error(err.message || 'Could not submit your report. Please try again.');
      },
    });
  };

  const isLoading = placesQuery.isLoading || pathwaysQuery.isLoading;
  const loadError = placesQuery.error || pathwaysQuery.error;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Report an Accessibility Barrier"
        description="Flag broken ramps, steps, narrow paths, or obstructions. Click the map to place the report pin accurately."
      />

      {isLoading ? (
        <Loader label="Loading campus map data..." fullHeight />
      ) : loadError ? (
        <ErrorState
          title="Unable to load campus data"
          message={loadError.message}
          onRetry={() => {
            placesQuery.refetch();
            pathwaysQuery.refetch();
          }}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
            <ReportForm
              places={places}
              pathways={pathways}
              selectedLatLng={pinnedLocation}
              initialPathwayId={initialPathwayId}
              onUseCurrentLocation={handleLocateMe}
              isLocating={geo.isLocating}
              onCoordinatesChange={setPinnedLocation}
              onSubmitForm={handleSubmitForm}
              isSubmitting={createReportMutation.isPending}
            />
          </div>

          <div className="lg:col-span-6">
            <MapView
              places={places}
              pathways={pathways}
              pinnedLocation={pinnedLocation}
              userLocation={geo.coords}
              onMapClick={(latLng) => {
                setPinnedLocation(latLng);
                toast.info('Report pin moved to clicked location.');
              }}
              onLocateMe={handleLocateMe}
              isLocating={geo.isLocating}
              showReports={false}
              heightClass="h-[420px] lg:h-[640px]"
              mapHint="Click anywhere on the map to pin the exact location of the accessibility barrier."
            />
          </div>
        </div>
      )}
    </div>
  );
}
