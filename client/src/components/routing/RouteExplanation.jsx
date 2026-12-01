import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { formatDistance, summarizeProfile } from '../../utils/formatters';
import { RouteSteps } from './RouteSteps';

export function RouteExplanation({ routeResult, profile }) {
  if (!routeResult) {
    return (
      <div aria-live="polite" className="sr-only">
        Select a starting location and destination, then choose Find Route.
      </div>
    );
  }

  const activeFlags = summarizeProfile(profile);

  if (routeResult.found === false) {
    const blockers = Array.isArray(routeResult.blockers) ? routeResult.blockers : [];

    return (
      <div
        aria-live="polite"
        role="region"
        aria-label="Route search result"
        className="space-y-3 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-red-950"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-red-900">
              No accessible route could be found for the selected preferences.
            </h3>
            {routeResult.reason && (
              <p className="mt-1 text-sm text-red-800 leading-relaxed">{routeResult.reason}</p>
            )}
          </div>
        </div>

        {blockers.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-white p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-red-800">
              Reported Blockers
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {blockers.map((blocker, idx) => (
                <li key={blocker.pathwayId || idx} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                  <span>
                    <strong className="text-slate-900">
                      {blocker.pathwayName || blocker.pathwayId || 'Pathway'}:
                    </strong>{' '}
                    {blocker.cause || blocker.reason || 'Blocked or restricted'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {activeFlags.map((flag) => (
            <span
              key={flag}
              className="rounded-full border border-red-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-red-900"
            >
              {flag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-live="polite"
      role="region"
      aria-label="Route search result"
      className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Accessible Route Found
            </p>
            <p className="text-2xl font-extrabold text-navy-900">
              {formatDistance(routeResult.distanceM)}
            </p>
            {typeof routeResult.baselineDistanceM === 'number' &&
              routeResult.baselineDistanceM !== routeResult.distanceM && (
                <p className="text-xs text-slate-600">
                  Unrestricted shortest distance: {formatDistance(routeResult.baselineDistanceM)}
                </p>
              )}
          </div>
        </div>
        {routeResult.isMockData && (
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800">
            Mock Preview
          </span>
        )}
      </div>

      {routeResult.explanation && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-white p-3 text-sm text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          <p className="leading-relaxed">{routeResult.explanation}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5" aria-label="Selected accessibility preferences">
        {activeFlags.map((flag) => (
          <span
            key={flag}
            className="rounded-full border border-sky-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy-800"
          >
            {flag}
          </span>
        ))}
      </div>

      <RouteSteps steps={routeResult.steps} />
    </div>
  );
}
