import { useEffect } from 'react';
import L from 'leaflet';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { DEFAULT_MAP_ZOOM, DEMO_CAMPUS_CENTER } from '../../utils/coordinates';
import { PlaceMarker } from './PlaceMarker';
import { PathwayLayer } from './PathwayLayer';
import { RouteLayer } from './RouteLayer';
import { ReportMarker } from './ReportMarker';
import { MapControls } from './MapControls';
import { MapLegend } from './MapLegend';

function MapClickListener({ onMapClick }) {
  useMapEvents({
    click(event) {
      if (onMapClick) {
        onMapClick([event.latlng.lat, event.latlng.lng]);
      }
    },
  });
  return null;
}

function MapCenterUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (Array.isArray(center) && center.length === 2) {
      map.setView(center, Math.max(map.getZoom(), 17));
    }
  }, [center, map]);
  return null;
}

const pinIcon = L.divIcon({
  className: 'pathable-selected-pin',
  html: '<div style="width:28px;height:28px;border-radius:9999px;background:#0f2342;border:3px solid #14b8a6;box-shadow:0 3px 10px rgba(15,23,42,0.4);"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export function MapView({
  places = [],
  pathways = [],
  reports = [],
  routeResult = null,
  selectedStartId = '',
  selectedEndId = '',
  userLocation = null,
  pinnedLocation = null,
  onSelectStart,
  onSelectEnd,
  onMapClick,
  onLocateMe,
  isLocating = false,
  showReports = true,
  onToggleReports,
  onRefreshData,
  isRefreshing = false,
  showLegend = true,
  heightClass = 'h-[480px] lg:h-[640px]',
  mapHint = null,
}) {
  const hasDemoCoords = places.some((p) => p.isDemoCoordinate);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
      {(hasDemoCoords || mapHint) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-sky-50 px-4 py-2 text-xs text-navy-900">
          <span>
            {mapHint ||
              'Sample/Demo campus coordinates shown until verified MNNIT Allahabad survey GeoJSON is connected.'}
          </span>
        </div>
      )}

      <div className={`relative w-full ${heightClass}`}>
        <MapContainer
          center={DEMO_CAMPUS_CENTER}
          zoom={DEFAULT_MAP_ZOOM}
          zoomControl={false}
          className="h-full w-full"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickListener onMapClick={onMapClick} />
          {userLocation && <MapCenterUpdater center={userLocation} />}

          <PathwayLayer pathways={pathways} />

          {places.map((place) => (
            <PlaceMarker
              key={place._id}
              place={place}
              isSelectedStart={place._id === selectedStartId}
              isSelectedEnd={place._id === selectedEndId}
              onSelectStart={onSelectStart}
              onSelectEnd={onSelectEnd}
            />
          ))}

          {showReports &&
            reports.map((report) => <ReportMarker key={report._id} report={report} />)}

          <RouteLayer routeResult={routeResult} />

          {userLocation && (
            <CircleMarker
              center={userLocation}
              radius={9}
              pathOptions={{
                color: '#ffffff',
                weight: 3,
                fillColor: '#0284c7',
                fillOpacity: 1,
              }}
            >
              <Popup>Your current location</Popup>
            </CircleMarker>
          )}

          {pinnedLocation && (
            <Marker position={pinnedLocation} icon={pinIcon}>
              <Popup>Selected report location</Popup>
            </Marker>
          )}

          <MapControls
            onLocateMe={onLocateMe}
            isLocating={isLocating}
            showReports={showReports}
            onToggleReports={onToggleReports}
            onRefreshData={onRefreshData}
            isRefreshing={isRefreshing}
          />
        </MapContainer>

        {showLegend && (
          <div className="pointer-events-auto absolute bottom-3 left-3 z-[450] max-w-[260px]">
            <MapLegend />
          </div>
        )}
      </div>
    </div>
  );
}
