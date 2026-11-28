import {
  DEG_TO_RAD,
  EARTH_MEAN_RADIUS_M,
  RAD_TO_DEG,
  clamp,
  clampUnit,
  sanitizeMin,
} from "./constants";

export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface GreatCircleResult {
  distanceM: number;
  angularSeparationRad: number;
  angularSeparationDeg: number;
  isIdentical: boolean;
  isAntipodal: boolean;
}

export interface RhumbLineResult {
  distanceM: number;
  bearingDeg: number;
  points: GeoPoint[];
}

/** Normalize longitude to [-180, 180]. */
export function normalizeLon(lonDeg: number): number {
  if (!Number.isFinite(lonDeg)) return 0;
  let lon = ((lonDeg + 180) % 360 + 360) % 360 - 180;
  if (lon === -180 && lonDeg > 0) lon = 180;
  return lon;
}

/**
 * Great-circle distance using the Haversine formula.
 */
export function calculateGreatCircleDistance(
  lat1Deg: number,
  lon1Deg: number,
  lat2Deg: number,
  lon2Deg: number,
  radiusM = EARTH_MEAN_RADIUS_M
): GreatCircleResult {
  const R = sanitizeMin(radiusM, 1);
  const phi1 = clamp(lat1Deg, -90, 90) * DEG_TO_RAD;
  const phi2 = clamp(lat2Deg, -90, 90) * DEG_TO_RAD;
  const lam1 = normalizeLon(lon1Deg) * DEG_TO_RAD;
  const lam2 = normalizeLon(lon2Deg) * DEG_TO_RAD;

  const dPhi = phi2 - phi1;
  let dLam = lam2 - lam1;
  if (dLam > Math.PI) dLam -= 2 * Math.PI;
  if (dLam < -Math.PI) dLam += 2 * Math.PI;

  const sinDPhi2 = Math.sin(dPhi / 2);
  const sinDLam2 = Math.sin(dLam / 2);
  const a = clamp(
    sinDPhi2 * sinDPhi2 + Math.cos(phi1) * Math.cos(phi2) * sinDLam2 * sinDLam2,
    0,
    1
  );
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));

  return {
    distanceM: R * c,
    angularSeparationRad: c,
    angularSeparationDeg: c * RAD_TO_DEG,
    isIdentical: c < 1e-6,
    isAntipodal: Math.abs(c - Math.PI) < 1e-3,
  };
}

function latLonToVec3(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = clamp(latDeg, -90, 90) * DEG_TO_RAD;
  const lon = normalizeLon(lonDeg) * DEG_TO_RAD;
  const cosLat = Math.cos(lat);
  return [cosLat * Math.cos(lon), cosLat * Math.sin(lon), Math.sin(lat)];
}

function vec3ToLatLon(v: [number, number, number]): GeoPoint {
  const [x, y, z] = v;
  const mag = Math.hypot(x, y, z) || 1;
  const lat = Math.asin(clampUnit(z / mag)) * RAD_TO_DEG;
  const lon = Math.atan2(y, x) * RAD_TO_DEG;
  return { lat, lon: normalizeLon(lon) };
}

/**
 * Generates an interpolated great-circle path using spherical linear interpolation (SLERP).
 * Handles identical locations, polar points, antimeridian crossings, and antipodal points cleanly.
 */
export function interpolateGreatCirclePath(
  lat1Deg: number,
  lon1Deg: number,
  lat2Deg: number,
  lon2Deg: number,
  steps = 72
): GeoPoint[] {
  const count = Math.max(2, Math.floor(steps));
  const v1 = latLonToVec3(lat1Deg, lon1Deg);
  const v2 = latLonToVec3(lat2Deg, lon2Deg);
  const dot = clampUnit(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]);
  const omega = Math.acos(dot);

  if (omega < 1e-6) {
    return Array.from({ length: count + 1 }, () => ({
      lat: clamp(lat1Deg, -90, 90),
      lon: normalizeLon(lon1Deg),
    }));
  }

  // Near-antipodal fallback: pick a deterministic perpendicular axis for SLERP
  if (Math.PI - omega < 1e-4) {
    const ref: [number, number, number] = Math.abs(v1[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const perp: [number, number, number] = [
      v1[1] * ref[2] - v1[2] * ref[1],
      v1[2] * ref[0] - v1[0] * ref[2],
      v1[0] * ref[1] - v1[1] * ref[0],
    ];
    const pMag = Math.hypot(perp[0], perp[1], perp[2]) || 1;
    const u: [number, number, number] = [perp[0] / pMag, perp[1] / pMag, perp[2] / pMag];

    const points: GeoPoint[] = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const angle = t * Math.PI;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      points.push(
        vec3ToLatLon([
          v1[0] * c + u[0] * s,
          v1[1] * c + u[1] * s,
          v1[2] * c + u[2] * s,
        ])
      );
    }
    return points;
  }

  const sinOmega = Math.sin(omega);
  const points: GeoPoint[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const w1 = Math.sin((1 - t) * omega) / sinOmega;
    const w2 = Math.sin(t * omega) / sinOmega;
    points.push(
      vec3ToLatLon([
        w1 * v1[0] + w2 * v2[0],
        w1 * v1[1] + w2 * v2[1],
        w1 * v1[2] + w2 * v2[2],
      ])
    );
  }
  return points;
}

/**
 * Calculates rhumb-line (constant compass bearing) distance and sample points.
 */
export function calculateRhumbLine(
  lat1Deg: number,
  lon1Deg: number,
  lat2Deg: number,
  lon2Deg: number,
  radiusM = EARTH_MEAN_RADIUS_M,
  steps = 48
): RhumbLineResult {
  const R = sanitizeMin(radiusM, 1);
  const lat1 = clamp(lat1Deg, -89.5, 89.5);
  const lat2 = clamp(lat2Deg, -89.5, 89.5);
  const lon1 = normalizeLon(lon1Deg);
  const lon2 = normalizeLon(lon2Deg);

  const phi1 = lat1 * DEG_TO_RAD;
  const phi2 = lat2 * DEG_TO_RAD;
  const dPhi = phi2 - phi1;

  let dLam = (lon2 - lon1) * DEG_TO_RAD;
  if (Math.abs(dLam) > Math.PI) {
    dLam = dLam > 0 ? -(2 * Math.PI - dLam) : 2 * Math.PI + dLam;
  }

  const dPsi = Math.log(
    Math.tan(Math.PI / 4 + phi2 / 2) / Math.tan(Math.PI / 4 + phi1 / 2)
  );
  const q = Math.abs(dPsi) > 1e-10 ? dPhi / dPsi : Math.cos(phi1);
  const delta = Math.hypot(dPhi, q * dLam);
  const distanceM = R * delta;
  const bearingDeg = ((Math.atan2(dLam, dPsi) * RAD_TO_DEG) % 360 + 360) % 360;

  const count = Math.max(2, Math.floor(steps));
  const points: GeoPoint[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    points.push({
      lat: lat1 + t * (lat2 - lat1),
      lon: normalizeLon(lon1 + t * (dLam * RAD_TO_DEG)),
    });
  }

  return { distanceM, bearingDeg, points };
}

/**
 * Calibrated North-Pole-centered Azimuthal Equidistant flat-disk distance formula.
 * Radial coordinate r = R * (pi/2 - phi) preserves true meridional distance from North Pole,
 * causing severe longitudinal stretching in the Southern Hemisphere compared to Earth's globe.
 */
export function calculateFlatDiskDistance(
  lat1Deg: number,
  lon1Deg: number,
  lat2Deg: number,
  lon2Deg: number,
  radiusM = EARTH_MEAN_RADIUS_M
): number {
  const R = sanitizeMin(radiusM, 1);
  const r1 = R * (90 - clamp(lat1Deg, -90, 90)) * DEG_TO_RAD;
  const r2 = R * (90 - clamp(lat2Deg, -90, 90)) * DEG_TO_RAD;
  const dLon = (normalizeLon(lon2Deg) - normalizeLon(lon1Deg)) * DEG_TO_RAD;
  const squared = Math.max(0, r1 * r1 + r2 * r2 - 2 * r1 * r2 * Math.cos(dLon));
  return Math.sqrt(squared);
}
