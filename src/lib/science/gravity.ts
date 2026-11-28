import {
  DEG_TO_RAD,
  EARTH_MASS_KG,
  EARTH_MEAN_RADIUS_M,
  GRAVITATIONAL_CONSTANT,
  clamp,
  sanitizeMin,
} from "./constants";

export interface GravityCalculationResult {
  altitudeM: number;
  distanceFromCenterM: number;
  accelerationMps2: number;
  ratioToSurface: number;
}

/**
 * Exterior Newtonian gravitational acceleration for a spherically symmetric Earth:
 * g(r) = G * M / r^2, valid only outside the surface (r >= R).
 */
export function calculateGravitationalAcceleration(
  altitudeM: number,
  radiusM = EARTH_MEAN_RADIUS_M,
  earthMassKg = EARTH_MASS_KG
): GravityCalculationResult {
  const R = sanitizeMin(radiusM, 1);
  const alt = sanitizeMin(altitudeM, 0);
  const r = R + alt;
  const M = sanitizeMin(earthMassKg, 1);

  const accelerationMps2 = (GRAVITATIONAL_CONSTANT * M) / (r * r);
  const surfaceG = (GRAVITATIONAL_CONSTANT * M) / (R * R);

  return {
    altitudeM: alt,
    distanceFromCenterM: r,
    accelerationMps2,
    ratioToSurface: surfaceG > 0 ? accelerationMps2 / surfaceG : 0,
  };
}

/**
 * Returns the 2D unit gravity vector pointing toward Earth's center (0, 0)
 * for an observer placed at polar angle thetaDeg (0° = top / North, 90° = right / East).
 */
export function getLocalGravityUnitVector(thetaDeg: number): {
  gx: number;
  gy: number;
  nx: number;
  ny: number;
} {
  const rad = (Number.isFinite(thetaDeg) ? thetaDeg : 0) * DEG_TO_RAD;
  // Angle 0 at top (0, -1 in screen SVG coords, or (0, 1) in standard math coords)
  // Using standard math coordinates where +y is up: position = (sin(theta), cos(theta))
  const nx = Math.sin(rad);
  const ny = Math.cos(rad);
  return {
    nx,
    ny,
    gx: -nx,
    gy: -ny,
  };
}

/**
 * Integrates one discrete free-fall step under radial inverse-square gravity,
 * clamping impact at Earth's surface (altitude = 0).
 */
export function stepRadialFreeFall(
  altitudeM: number,
  radialVelocityMps: number,
  dtSeconds: number,
  radiusM = EARTH_MEAN_RADIUS_M
): { altitudeM: number; radialVelocityMps: number; landed: boolean } {
  const dt = clamp(dtSeconds, 0, 0.1);
  if (altitudeM <= 0) {
    return { altitudeM: 0, radialVelocityMps: 0, landed: true };
  }

  const { accelerationMps2 } = calculateGravitationalAcceleration(altitudeM, radiusM);
  // Radial velocity is negative when falling inward
  const nextVel = radialVelocityMps - accelerationMps2 * dt;
  const nextAlt = altitudeM + nextVel * dt;

  if (nextAlt <= 0) {
    return { altitudeM: 0, radialVelocityMps: 0, landed: true };
  }

  return {
    altitudeM: nextAlt,
    radialVelocityMps: nextVel,
    landed: false,
  };
}
