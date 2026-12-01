import { ArrowUpDown, Navigation, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';
import { ErrorState } from '../common/ErrorState';
import { PlaceSelector } from './PlaceSelector';
import { AccessibilityOptions } from './AccessibilityOptions';
import { RouteExplanation } from './RouteExplanation';

export function RoutePanel({
  places = [],
  fromId,
  toId,
  fromCoords,
  profile,
  routeResult,
  isSearching,
  searchError,
  isLocating,
  onChangeFromId,
  onChangeToId,
  onSwap,
  onClear,
  onUseCurrentLocation,
  onChangeProfile,
  onFindRoute,
}) {
  const canSearch = Boolean((fromId || fromCoords) && toId && !isSearching);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (canSearch) {
      onFindRoute();
    }
  };

  return (
    <aside
      aria-label="Accessible route planner"
      className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Route Planner</h2>
          <p className="text-xs text-slate-500">
            Set origin, destination, and mobility preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <PlaceSelector
          label="Starting location"
          places={places}
          selectedId={fromId}
          usingCurrentLocation={Boolean(fromCoords && !fromId)}
          onChange={onChangeFromId}
          allowCurrentLocation
          onUseCurrentLocation={onUseCurrentLocation}
          isLocating={isLocating}
          placeholder="Search start building or gate..."
        />

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onSwap}
            disabled={!fromId && !toId}
            aria-label="Swap starting location and destination"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45 cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            Swap start &amp; destination
          </button>
        </div>

        <PlaceSelector
          label="Destination"
          places={places}
          selectedId={toId}
          onChange={onChangeToId}
          placeholder="Search destination building..."
        />

        <AccessibilityOptions
          profile={profile}
          onChange={onChangeProfile}
          disabled={isSearching}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSearching}
          disabled={!canSearch}
          leftIcon={Navigation}
          className="w-full"
        >
          {isSearching ? 'Calculating Route...' : 'Find Accessible Route'}
        </Button>
      </form>

      {searchError && (
        <ErrorState
          title="Could not calculate route"
          message={searchError.message || 'Unable to connect to the server. Please try again.'}
          onRetry={canSearch ? onFindRoute : undefined}
        />
      )}

      {isSearching && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 animate-pulse"
        >
          <div className="h-4 w-1/2 rounded bg-slate-200" />
          <div className="h-7 w-1/3 rounded bg-slate-200" />
          <div className="h-12 w-full rounded bg-slate-200" />
        </div>
      )}

      {!isSearching && <RouteExplanation routeResult={routeResult} profile={profile} />}
    </aside>
  );
}
