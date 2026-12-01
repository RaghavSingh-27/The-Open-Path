/**
 * GeoJSON <-> Leaflet coordinate conversion utilities.
 * Backend GeoJSON uses [longitude, latitude].
 * Leaflet expects [latitude, longitude].
 */

export const DEMO_CAMPUS_CENTER = [25.492, 81.8639]; // Demonstration center near MNNIT Allahabad
export const DEFAULT_MAP_ZOOM = 17;

/**
 * Convert a GeoJSON [lng, lat] coordinate pair to Leaflet [lat, lng].
 * @param {[number, number]} geoCoords
 * @returns {[number, number] | null}
 */
export function toLeafletLatLng(geoCoords) {
  if (!Array.isArray(geoCoords) || geoCoords.length < 2) {
    return null;
  }
  const [lng, lat] = geoCoords;
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    return null;
  }
  return [lat, lng];
}

/**
 * Convert a Leaflet [lat, lng] coordinate pair to GeoJSON [lng, lat].
 * @param {[number, number]} leafletCoords
 * @returns {[number, number] | null}
 */
export function toGeoJsonLngLat(leafletCoords) {
  if (!Array.isArray(leafletCoords) || leafletCoords.length < 2) {
    return null;
  }
  const [lat, lng] = leafletCoords;
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    return null;
  }
  return [lng, lat];
}

/**
 * Convert an array of GeoJSON [lng, lat] coordinates to Leaflet [lat, lng] positions.
 * @param {Array<[number, number]>} coordinates
 * @returns {Array<[number, number]>}
 */
export function lineStringToLeaflet(coordinates) {
  if (!Array.isArray(coordinates)) {
    return [];
  }
  return coordinates.map(toLeafletLatLng).filter(Boolean);
}

/**
 * Compute Leaflet LatLngBounds tuple [[south, west], [north, east]] from [lat, lng] positions.
 * @param {Array<[number, number]>} positions
 * @returns {[[number, number], [number, number]] | null}
 */
export function getBoundsFromLatLngs(positions) {
  if (!Array.isArray(positions) || positions.length === 0) {
    return null;
  }
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const pos of positions) {
    if (!Array.isArray(pos) || pos.length < 2) continue;
    const [lat, lng] = pos;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }

  if (!Number.isFinite(minLat)) {
    return null;
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ];
}

/**
 * Format [lat, lng] for human-readable accessible display.
 * @param {[number, number] | null} latLng
 * @returns {string}
 */
export function formatLatLng(latLng) {
  if (!Array.isArray(latLng) || latLng.length < 2) {
    return 'Location not set';
  }
  const [lat, lng] = latLng;
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
