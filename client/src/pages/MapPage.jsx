import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileWarning, MapPinOff } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/PageHeader';
import { MapView } from '../components/map/MapView';
import { RoutePanel } from '../components/routing/RoutePanel';
import { Loader } from '../components/common/Loader';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { usePathways, usePlaces } from '../hooks/usePlaces';
import { useReports } from '../hooks/useReports';
import { useRoute } from '../hooks/useRoute';
import { useGeolocation } from '../hooks/useGeolocation';
import { toGeoJsonLngLat } from '../utils/coordinates';
import { DEFAULT_ACCESSIBILITY_PROFILE } from '../utils/formatters';

export default function MapPage({ defaultFocusRoute = false }) {
  const { user } = useAuth();
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [fromCoords, setFromCoords] = useState(null);
  const [showReports, setShowReports] = useState(true);
  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_ACCESSIBILITY_PROFILE,
    ...(user?.profile || {}),
  }));

  useEffect(() => {
    if (user?.profile) {
      setProfile({
        ...DEFAULT_ACCESSIBILITY_PROFILE,
        ...user.profile,
      });
    }
  }, [user]);

  const placesQuery = usePlaces();
  const pathwaysQuery = usePathways();
  const reportsQuery = useReports();
  const routeMutation = useRoute();
  const geo = useGeolocation();

  const places = placesQuery.data || [];
  const pathways = pathwaysQuery.data || [];
  const reports = reportsQuery.data || [];

  const handleUseCurrentLocation = async () => {
    try {
      const latLng = await geo.locate();
      setFromId('');
      setFromCoords(toGeoJsonLngLat(latLng));
      toast.success('Current location set as starting point.');
    } catch (err) {
      toast.error(err.message || 'Unable to access your location.');
    }
  };

  const handleSelectStartFromMap = (place) => {
    setFromCoords(null);
    setFromId(place._id);
    toast.success(`Start set to ${place.name}`);
  };

  const handleSelectEndFromMap = (place) => {
    setToId(place._id);
    toast.success(`Destination set to ${place.name}`);
  };

  const handleSwap = () => {
    const prevFrom = fromId;
    setFromCoords(null);
    setFromId(toId);
    setToId(prevFrom);
  };

  const handleClear = () => {
    setFromId('');
    setToId('');
    setFromCoords(null);
    routeMutation.reset();
  };

  const handleFindRoute = () => {
    routeMutation.mutate(
      {
        fromId: fromId || undefined,
        toId,
        fromCoords: fromCoords || undefined,
        profile,
      },
      {
        onSuccess: (data) => {
          if (data?.found) {
            toast.success('Accessible route ready.');
          } else {
            toast.warning('No accessible route found for these preferences.');
          }
        },
        onError: (err) => {
          toast.error(err.message || 'Failed to compute route.');
        },
      }
    );
  };

  const handleRefreshAll = async () => {
    await Promise.all([placesQuery.refetch(), pathwaysQuery.refetch(), reportsQuery.refetch()]);
    toast.success('Map data refreshed.');
  };

  const isInitialLoading = placesQuery.isLoading || pathwaysQuery.isLoading;
  const loadError = placesQuery.error || pathwaysQuery.error;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={defaultFocusRoute ? 'Find Accessible Route' : 'Interactive Campus Map'}
        description="Explore MNNIT Allahabad pilot pathways, inspect reported barriers, and compute mobility-aware routes."
        actions={
          <Link
            to="/report"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 shadow-xs"
          >
            <FileWarning className="h-4 w-4" aria-hidden="true" />
            Report a Barrier
          </Link>
        }
      />

      {isInitialLoading ? (
        <Loader label="Loading campus map, pathways, and locations..." fullHeight />
      ) : loadError ? (
        <ErrorState
          title="Unable to load campus map data"
          message={loadError.message || 'Unable to connect to the server. Please try again.'}
          onRetry={handleRefreshAll}
        />
      ) : places.length === 0 ? (
        <EmptyState
          icon={MapPinOff}
          title="No campus locations found."
          description="Campus nodes have not been loaded yet. Refresh or check back once the backend seed is ready."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 xl:col-span-4">
            <RoutePanel
              places={places}
              fromId={fromId}
              toId={toId}
              fromCoords={fromCoords}
              profile={profile}
              routeResult={routeMutation.data}
              isSearching={routeMutation.isPending}
              searchError={routeMutation.error}
              isLocating={geo.isLocating}
              onChangeFromId={(val) => {
                setFromCoords(null);
                setFromId(val);
              }}
              onChangeToId={setToId}
              onSwap={handleSwap}
              onClear={handleClear}
              onUseCurrentLocation={handleUseCurrentLocation}
              onChangeProfile={setProfile}
              onFindRoute={handleFindRoute}
            />
          </div>

          <div className="lg:col-span-7 xl:col-span-8">
            <MapView
              places={places}
              pathways={pathways}
              reports={reports}
              routeResult={routeMutation.data}
              selectedStartId={fromId}
              selectedEndId={toId}
              userLocation={geo.coords}
              onSelectStart={handleSelectStartFromMap}
              onSelectEnd={handleSelectEndFromMap}
              onLocateMe={handleUseCurrentLocation}
              isLocating={geo.isLocating}
              showReports={showReports}
              onToggleReports={() => setShowReports((prev) => !prev)}
              onRefreshData={handleRefreshAll}
              isRefreshing={
                placesQuery.isFetching || pathwaysQuery.isFetching || reportsQuery.isFetching
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
