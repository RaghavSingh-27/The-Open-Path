const EARTH_RADIUS_M = 6371000;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Compute Haversine distance in metres between two GeoJSON [lng, lat] points.
 * @param {[number, number]} coordA - [lng, lat]
 * @param {[number, number]} coordB - [lng, lat]
 * @returns {number}
 */
export function haversineMeters(coordA, coordB) {
  if (!Array.isArray(coordA) || !Array.isArray(coordB) || coordA.length < 2 || coordB.length < 2) {
    return 0;
  }
  const [lng1, lat1] = coordA;
  const [lng2, lat2] = coordB;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * Compute total length in metres of a GeoJSON LineString coordinates array.
 * @param {Array<[number, number]>} coordinates
 * @returns {number}
 */
export function lineStringLengthMeters(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return 0;
  }
  let total = 0;
  for (let i = 1; i < coordinates.length; i += 1) {
    total += haversineMeters(coordinates[i - 1], coordinates[i]);
  }
  return Math.round(total);
}
