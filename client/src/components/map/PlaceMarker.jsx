import L from 'leaflet';
import { Marker, Popup } from 'react-leaflet';
import { toLeafletLatLng } from '../../utils/coordinates';
import { PLACE_TYPE_LABELS } from '../../utils/formatters';

function createPlaceIcon(type, isSelectedStart, isSelectedEnd) {
  const bg = isSelectedStart
    ? '#0d9488'
    : isSelectedEnd
      ? '#dc2626'
      : type === 'gate'
        ? '#0f2342'
        : '#1e457d';

  const ring = isSelectedStart || isSelectedEnd ? 'box-shadow:0 0 0 4px rgba(255,255,255,0.9), 0 4px 10px rgba(15,23,42,0.35);' : 'box-shadow:0 2px 6px rgba(15,23,42,0.3);';
  const label = isSelectedStart ? 'A' : isSelectedEnd ? 'B' : '';

  return L.divIcon({
    className: 'pathable-place-marker',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;${ring}">${label || '<span style="width:8px;height:8px;border-radius:9999px;background:#fff;display:block;"></span>'}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export function PlaceMarker({
  place,
  isSelectedStart = false,
  isSelectedEnd = false,
  onSelectStart,
  onSelectEnd,
}) {
  const position = toLeafletLatLng(place?.location?.coordinates);
  if (!position) return null;

  const acc = place.accessibility || {};

  return (
    <Marker
      position={position}
      icon={createPlaceIcon(place.type, isSelectedStart, isSelectedEnd)}
      title={place.name}
    >
      <Popup minWidth={230} maxWidth={280}>
        <div className="space-y-2 text-slate-800">
          <div>
            <span className="inline-block rounded bg-navy-50 px-2 py-0.5 text-[11px] font-semibold text-navy-800">
              {place.code} · {PLACE_TYPE_LABELS[place.type] || place.type}
            </span>
            <h3 className="mt-1 text-sm font-bold text-navy-900">{place.name}</h3>
          </div>

          <ul className="space-y-1 text-xs text-slate-600">
            <li>Step-free entrance: {acc.stepFreeEntrance ? 'Yes' : 'No / Unknown'}</li>
            <li>Lift available: {acc.hasLift ? 'Yes' : 'No'}</li>
            <li>Accessible toilet: {acc.accessibleToilet ? 'Yes' : 'No'}</li>
            {acc.notes && <li className="italic text-slate-500">{acc.notes}</li>}
          </ul>

          {(onSelectStart || onSelectEnd) && (
            <div className="flex gap-2 pt-1">
              {onSelectStart && (
                <button
                  type="button"
                  onClick={() => onSelectStart(place)}
                  className="flex-1 rounded-md bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-600 cursor-pointer"
                >
                  Set Start
                </button>
              )}
              {onSelectEnd && (
                <button
                  type="button"
                  onClick={() => onSelectEnd(place)}
                  className="flex-1 rounded-md bg-navy-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                >
                  Set Destination
                </button>
              )}
            </div>
          )}
        </div>
      </Popup>
    </Marker>
  );
}
