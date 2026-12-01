import { useMap } from 'react-leaflet';
import {
  Compass,
  Crosshair,
  Layers,
  Minus,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { DEFAULT_MAP_ZOOM, DEMO_CAMPUS_CENTER } from '../../utils/coordinates';

export function MapControls({
  onLocateMe,
  isLocating = false,
  showReports = true,
  onToggleReports,
  onRefreshData,
  isRefreshing = false,
}) {
  const map = useMap();

  const btnClass =
    'flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-800 shadow-md hover:bg-slate-50 hover:text-navy-900 cursor-pointer disabled:opacity-50';

  return (
    <div
      className="leaflet-top leaflet-right pointer-events-auto m-3 flex flex-col gap-2"
      style={{ zIndex: 450 }}
    >
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => map.zoomIn()}
          aria-label="Zoom in map"
          title="Zoom in"
          className={btnClass}
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          aria-label="Zoom out map"
          title="Zoom out"
          className={btnClass}
        >
          <Minus className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {onLocateMe && (
        <button
          type="button"
          onClick={onLocateMe}
          disabled={isLocating}
          aria-label="Center on my current location"
          title="Use my location"
          className={btnClass}
        >
          <Crosshair
            className={`h-5 w-5 ${isLocating ? 'animate-pulse text-teal-700' : ''}`}
            aria-hidden="true"
          />
        </button>
      )}

      <button
        type="button"
        onClick={() => map.setView(DEMO_CAMPUS_CENTER, DEFAULT_MAP_ZOOM)}
        aria-label="Recenter on MNNIT campus pilot area"
        title="Recenter campus"
        className={btnClass}
      >
        <Compass className="h-5 w-5" aria-hidden="true" />
      </button>

      {onToggleReports && (
        <button
          type="button"
          onClick={onToggleReports}
          aria-pressed={showReports}
          aria-label={showReports ? 'Hide barrier report markers' : 'Show barrier report markers'}
          title={showReports ? 'Hide barrier markers' : 'Show barrier markers'}
          className={`${btnClass} ${showReports ? 'ring-2 ring-teal-600 text-teal-700' : ''}`}
        >
          <Layers className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {onRefreshData && (
        <button
          type="button"
          onClick={onRefreshData}
          disabled={isRefreshing}
          aria-label="Refresh pathways and reports from server"
          title="Refresh map data"
          className={btnClass}
        >
          <RefreshCw
            className={`h-5 w-5 ${isRefreshing ? 'animate-spin text-navy-700' : ''}`}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}
