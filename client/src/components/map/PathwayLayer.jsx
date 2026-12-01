import { Link } from 'react-router-dom';
import { Polyline, Popup } from 'react-leaflet';
import { lineStringToLeaflet } from '../../utils/coordinates';
import { formatDistance, PATHWAY_STATUS_META } from '../../utils/formatters';
import { PathwayStatusBadge } from '../common/StatusBadge';

export function PathwayLayer({ pathways = [], onSelectPathway }) {
  return (
    <>
      {pathways.map((pathway) => {
        const positions = lineStringToLeaflet(pathway?.geometry?.coordinates);
        if (positions.length < 2) return null;

        const styleMeta = PATHWAY_STATUS_META[pathway.status] || PATHWAY_STATUS_META.open;

        return (
          <Polyline
            key={pathway._id}
            positions={positions}
            pathOptions={{
              color: styleMeta.color,
              weight: styleMeta.weight,
              opacity: 0.85,
              dashArray: styleMeta.dashArray,
            }}
            eventHandlers={{
              click: () => {
                if (onSelectPathway) onSelectPathway(pathway);
              },
            }}
          >
            <Popup minWidth={220}>
              <div className="space-y-2 text-slate-800">
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-bold text-navy-900">{pathway.name}</h3>
                  <div>
                    <PathwayStatusBadge status={pathway.status} />
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
                  <div>
                    <dt className="font-medium text-slate-500">Length</dt>
                    <dd className="font-semibold text-slate-800">
                      {formatDistance(pathway.lengthM)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Slope</dt>
                    <dd className="font-semibold text-slate-800">{pathway.slopePercent}%</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Width</dt>
                    <dd className="font-semibold text-slate-800">{pathway.widthM} m</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Stairs / Ramp</dt>
                    <dd className="font-semibold text-slate-800">
                      {pathway.hasStairs
                        ? `Stairs (${pathway.stairCount || 'Yes'})`
                        : pathway.hasRamp
                          ? 'Ramp'
                          : 'Level'}
                    </dd>
                  </div>
                </dl>

                <Link
                  to={`/report?pathwayId=${encodeURIComponent(pathway._id)}`}
                  className="inline-block text-xs font-semibold text-navy-800 hover:underline"
                >
                  Report barrier on this pathway &rarr;
                </Link>
              </div>
            </Popup>
          </Polyline>
        );
      })}
    </>
  );
}
