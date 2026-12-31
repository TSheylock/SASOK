/** WGS84 geodesy. Global coordinates stay in float64. */

export const WGS84_A = 6378137;
export const WGS84_F = 1 / 298.257223563;
export const WGS84_E2 = WGS84_F * (2 - WGS84_F);

export type Geodetic = {
  lat: number;
  lon: number;
  h: number;
};

export type Ecef = {
  x: number;
  y: number;
  z: number;
};

export type Enu = {
  east: number;
  north: number;
  up: number;
};

const DEG = Math.PI / 180;

export function geodeticToEcef(point: Geodetic): Ecef {
  const lat = point.lat * DEG;
  const lon = point.lon * DEG;
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const n = WGS84_A / Math.sqrt(1 - WGS84_E2 * sinLat * sinLat);
  return {
    x: (n + point.h) * cosLat * Math.cos(lon),
    y: (n + point.h) * cosLat * Math.sin(lon),
    z: (n * (1 - WGS84_E2) + point.h) * sinLat,
  };
}

export function ecefToEnu(point: Ecef, origin: Geodetic): Enu {
  const originEcef = geodeticToEcef(origin);
  const dx = point.x - originEcef.x;
  const dy = point.y - originEcef.y;
  const dz = point.z - originEcef.z;
  const lat = origin.lat * DEG;
  const lon = origin.lon * DEG;
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const sinLon = Math.sin(lon);
  const cosLon = Math.cos(lon);
  return {
    east: -sinLon * dx + cosLon * dy,
    north: -sinLat * cosLon * dx - sinLat * sinLon * dy + cosLat * dz,
    up: cosLat * cosLon * dx + cosLat * sinLon * dy + sinLat * dz,
  };
}

export function geodeticToEnu(point: Geodetic, origin: Geodetic): Enu {
  return ecefToEnu(geodeticToEcef(point), origin);
}

export function enuDistance(a: Enu, b: Enu): number {
  const de = a.east - b.east;
  const dn = a.north - b.north;
  const du = a.up - b.up;
  return Math.hypot(de, dn, du);
}

export function bearingDegrees(from: Enu, to: Enu): number {
  const east = to.east - from.east;
  const north = to.north - from.north;
  const deg = (Math.atan2(east, north) * 180) / Math.PI;
  return (deg + 360) % 360;
}

/** Great-circle distance on a sphere of radius WGS84_A. Use for labels, not local ENU placement. */
export function surfaceDistanceMeters(
  from: Pick<Geodetic, "lat" | "lon">,
  to: Pick<Geodetic, "lat" | "lon">,
): number {
  const lat1 = from.lat * DEG;
  const lat2 = to.lat * DEG;
  const dLat = lat2 - lat1;
  const dLon = (to.lon - from.lon) * DEG;
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const a = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  return 2 * WGS84_A * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Shows why global ECEF must not be stored as float32. */
export function float32EcefErrorMeters(point: Geodetic): number {
  const exact = geodeticToEcef(point);
  const rounded = {
    x: Math.fround(exact.x),
    y: Math.fround(exact.y),
    z: Math.fround(exact.z),
  };
  return Math.hypot(exact.x - rounded.x, exact.y - rounded.y, exact.z - rounded.z);
}
