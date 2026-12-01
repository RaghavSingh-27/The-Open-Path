import { useEffect } from 'react';
import { Polyline, useMap } from 'react-leaflet';
import { getBoundsFromLatLngs, lineStringToLeaflet } from '../../utils/coordinates';

export function RouteLayer({ routeResult }) {
  const map = useMap();
  const positions = routeResult?.found ? lineStringToLeaflet(routeResult.geometry) : [];

  useEffect(() => {
    if (positions.length >= 2) {
      const bounds = getBoundsFromLatLngs(positions);
      if (bounds) {
        map.fitBounds(bounds, { padding: [56, 56], maxZoom: 18 });
      }
    }
  }, [map, routeResult]); // eslint-disable-line react-hooks/exhaustive-deps

  if (positions.length < 2) {
    return null;
  }

  return (
    <>
      {/* Outer high-contrast casing */}
      <Polyline
        positions={positions}
        pathOptions={{
          color: '#0a1628',
          weight: 10,
          opacity: 0.9,
          className: 'pathable-route-line',
        }}
      />
      {/* Inner accessible route highlight */}
      <Polyline
        positions={positions}
        pathOptions={{
          color: '#38bdf8',
          weight: 5,
          opacity: 1,
          className: 'pathable-route-line',
        }}
      />
    </>
  );
}
