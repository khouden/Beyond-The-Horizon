import {
  DEG_TO_RAD,
  EARTH_AXIAL_TILT_DEG,
  RAD_TO_DEG,
  clamp,
  clampUnit,
} from "./constants";

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface CitySolarIllumination {
  solarElevationDeg: number;
  isDaylight: boolean;
  isTwilight: boolean;
  localSolarTimeHours: number;
  daylightDurationHours: number;
  dotProduct: number;
}

export interface StellarAltAzResult {
  altitudeDeg: number;
  azimuthDeg: number;
  isVisible: boolean;
}

/**
 * Approximate solar declination in degrees for a given day of year (1..365).
 * Uses an idealized circular-orbit sinusoidal model calibrated to March equinox (~day 80).
 */
export function calculateSolarDeclinationDeg(dayOfYear: number): number {
  const d = Number.isFinite(dayOfYear) ? dayOfYear : 80;
  const angle = ((2 * Math.PI) / 365) * (d - 80);
  return EARTH_AXIAL_TILT_DEG * Math.sin(angle);
}

/**
 * ECEF unit normal vector for geographical coordinates (latDeg, lonDeg).
 * +X = 0° lat, 0° lon; +Y = 0° lat, 90° E; +Z = North Pole.
 */
export function latLonToUnitNormal(latDeg: number, lonDeg: number): Vector3 {
  const lat = clamp(latDeg, -90, 90) * DEG_TO_RAD;
  const lon = (Number.isFinite(lonDeg) ? lonDeg : 0) * DEG_TO_RAD;
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.cos(lon),
    y: cosLat * Math.sin(lon),
    z: Math.sin(lat),
  };
}

/**
 * Unit vector pointing from Earth's center toward the Sun in ECEF coordinates.
 * At 12:00 UTC, the subsolar longitude is approximately 0° (idealized mean solar time).
 */
export function getSunDirectionECEF(utcHours: number, dayOfYear: number): Vector3 {
  const utc = Number.isFinite(utcHours) ? utcHours : 12;
  const decRad = calculateSolarDeclinationDeg(dayOfYear) * DEG_TO_RAD;
  const subsolarLonRad = (12 - utc) * 15 * DEG_TO_RAD;
  const cosDec = Math.cos(decRad);
  return {
    x: cosDec * Math.cos(subsolarLonRad),
    y: cosDec * Math.sin(subsolarLonRad),
    z: Math.sin(decRad),
  };
}

/**
 * Computes solar elevation, day/night state (n · s = 0 terminator),
 * idealized local solar time, and idealized daylight duration.
 */
export function calculateCitySolarIllumination(
  latDeg: number,
  lonDeg: number,
  utcHours: number,
  dayOfYear: number
): CitySolarIllumination {
  const n = latLonToUnitNormal(latDeg, lonDeg);
  const s = getSunDirectionECEF(utcHours, dayOfYear);
  const dotProduct = clampUnit(n.x * s.x + n.y * s.y + n.z * s.z);
  const solarElevationDeg = Math.asin(dotProduct) * RAD_TO_DEG;

  const localSolarTimeHours = (((utcHours + lonDeg / 15) % 24) + 24) % 24;

  const latRad = clamp(latDeg, -89.999, 89.999) * DEG_TO_RAD;
  const decRad = calculateSolarDeclinationDeg(dayOfYear) * DEG_TO_RAD;
  const cosH0 = -Math.tan(latRad) * Math.tan(decRad);

  let daylightDurationHours: number;
  if (cosH0 <= -1) {
    daylightDurationHours = 24;
  } else if (cosH0 >= 1) {
    daylightDurationHours = 0;
  } else {
    const h0Rad = Math.acos(cosH0);
    daylightDurationHours = (2 * h0Rad * RAD_TO_DEG) / 15;
  }

  return {
    solarElevationDeg,
    isDaylight: dotProduct > 0,
    isTwilight: dotProduct <= 0 && solarElevationDeg >= -6,
    localSolarTimeHours,
    daylightDurationHours,
    dotProduct,
  };
}

/**
 * Idealized celestial pole altitudes for an observer at latitudeDeg.
 */
export function calculateCelestialPoleAltitudes(latitudeDeg: number): {
  northPoleAltitudeDeg: number;
  southPoleAltitudeDeg: number;
  visibleHemisphere: "north" | "south" | "equator";
} {
  const lat = clamp(latitudeDeg, -90, 90);
  return {
    northPoleAltitudeDeg: lat,
    southPoleAltitudeDeg: -lat,
    visibleHemisphere: lat > 0.5 ? "north" : lat < -0.5 ? "south" : "equator",
  };
}

/**
 * Computes horizontal altitude and azimuth (from North, clockwise toward East)
 * for a star with declination (deg) and hour angle H (deg) at observer latitude (deg).
 * Uses: sin(h) = sin(phi)sin(delta) + cos(phi)cos(delta)cos(H)
 */
export function calculateStellarAltAz(
  latitudeDeg: number,
  declinationDeg: number,
  hourAngleDeg: number
): StellarAltAzResult {
  const phi = clamp(latitudeDeg, -90, 90) * DEG_TO_RAD;
  const delta = clamp(declinationDeg, -90, 90) * DEG_TO_RAD;
  const H = (Number.isFinite(hourAngleDeg) ? hourAngleDeg : 0) * DEG_TO_RAD;

  const sinAlt = clampUnit(
    Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(H)
  );
  const altRad = Math.asin(sinAlt);
  const cosAlt = Math.cos(altRad);

  let azimuthDeg = 0;
  if (cosAlt > 1e-6) {
    const sinAz = (-Math.cos(delta) * Math.sin(H)) / cosAlt;
    const cosAz =
      (Math.sin(delta) - Math.sin(phi) * sinAlt) / (Math.max(1e-6, Math.cos(phi)) * cosAlt);
    azimuthDeg = ((Math.atan2(sinAz, cosAz) * RAD_TO_DEG) % 360 + 360) % 360;
  }

  const altitudeDeg = altRad * RAD_TO_DEG;
  return {
    altitudeDeg,
    azimuthDeg,
    isVisible: altitudeDeg > 0,
  };
}

export type EclipsePhase = "none" | "penumbral" | "partial" | "total";

export interface LunarEclipseGeometryResult {
  moonOffsetFromShadowAxisUnits: number;
  umbraRadiusAtMoonUnits: number;
  penumbraRadiusAtMoonUnits: number;
  moonRadiusUnits: number;
  umbraCoverageFraction: number;
  penumbraCoverageFraction: number;
  phase: EclipsePhase;
}

/**
 * Computes the geometric intersection of two circles (e.g., Moon disk and Earth's shadow cone cross-section).
 * Returns fraction of circle A's area covered by circle B.
 */
function circleOverlapFraction(rA: number, rB: number, d: number): number {
  if (rA <= 0 || rB <= 0) return 0;
  if (d >= rA + rB) return 0;
  if (d <= Math.abs(rB - rA)) {
    return rB >= rA ? 1 : (rB * rB) / (rA * rA);
  }
  const rA2 = rA * rA;
  const rB2 = rB * rB;
  const d2 = d * d;
  const part1 = rA2 * Math.acos(clampUnit((d2 + rA2 - rB2) / (2 * d * rA)));
  const part2 = rB2 * Math.acos(clampUnit((d2 + rB2 - rA2) / (2 * d * rB)));
  const part3 =
    0.5 *
    Math.sqrt(
      Math.max(0, (-d + rA + rB) * (d + rA - rB) * (d - rA + rB) * (d + rA + rB))
    );
  const intersectionArea = part1 + part2 - part3;
  return clamp(intersectionArea / (Math.PI * rA2), 0, 1);
}

/**
 * Evaluates lunar eclipse geometry in normalized Earth-radii cross-sectional units
 * based on Moon orbital angle (degrees past anti-solar point) and orbital inclination tilt.
 */
export function calculateLunarEclipseGeometry(
  orbitalPhaseDeg: number,
  inclinationOffsetDeg: number,
  options?: {
    umbraRadiusUnits?: number;
    penumbraRadiusUnits?: number;
    moonRadiusUnits?: number;
    moonDistanceUnits?: number;
  }
): LunarEclipseGeometryResult {
  const umbraR = options?.umbraRadiusUnits ?? 0.72;
  const penumbraR = options?.penumbraRadiusUnits ?? 1.15;
  const moonR = options?.moonRadiusUnits ?? 0.272;
  const moonDist = options?.moonDistanceUnits ?? 18;

  // Phase 0 deg = directly behind Earth on anti-solar axis
  const phaseRad = clamp(orbitalPhaseDeg, -90, 90) * DEG_TO_RAD;
  const incRad = clamp(inclinationOffsetDeg, -10, 10) * DEG_TO_RAD;

  const lateralX = moonDist * Math.sin(phaseRad);
  const verticalY = moonDist * Math.sin(incRad) * Math.cos(phaseRad);
  const offset = Math.hypot(lateralX, verticalY);

  const umbraCoverageFraction = circleOverlapFraction(moonR, umbraR, offset);
  const penumbraCoverageFraction = circleOverlapFraction(moonR, penumbraR, offset);

  let phase: EclipsePhase = "none";
  if (umbraCoverageFraction >= 0.995) {
    phase = "total";
  } else if (umbraCoverageFraction > 0.005) {
    phase = "partial";
  } else if (penumbraCoverageFraction > 0.005) {
    phase = "penumbral";
  }

  return {
    moonOffsetFromShadowAxisUnits: offset,
    umbraRadiusAtMoonUnits: umbraR,
    penumbraRadiusAtMoonUnits: penumbraR,
    moonRadiusUnits: moonR,
    umbraCoverageFraction,
    penumbraCoverageFraction,
    phase,
  };
}
