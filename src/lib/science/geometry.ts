import {
  DEG_TO_RAD,
  EARTH_MEAN_RADIUS_M,
  RAD_TO_DEG,
  clamp,
  sanitizeMin,
} from "./constants";

export interface HorizonResult {
  observerHeightM: number;
  effectiveRadiusM: number;
  straightLineDistanceM: number;
  surfaceArcDistanceM: number;
  horizonDipAngleDeg: number;
}

export interface ShipOcclusionInput {
  observerHeightM: number;
  shipDistanceM: number;
  shipHeightM: number;
  radiusM?: number;
  refractionCoefficient?: number;
}

export interface ShipOcclusionResult {
  horizonDistanceM: number;
  horizonArcDistanceM: number;
  isBeyondHorizon: boolean;
  hiddenHeightM: number;
  visibleHeightM: number;
  visibilityPercent: number;
  geometricDropBelowHorizonM: number;
}

/**
 * Numerically stable tangent drop for horizontal tangent distance x on a sphere of radius R:
 * h = R - sqrt(R^2 - x^2) = x^2 / (R + sqrt(R^2 - x^2))
 */
export function calculateTangentDrop(
  horizontalDistanceM: number,
  radiusM = EARTH_MEAN_RADIUS_M
): number {
  const R = sanitizeMin(radiusM, 1);
  const x = Math.min(Math.abs(Number.isFinite(horizontalDistanceM) ? horizontalDistanceM : 0), R);
  const underRoot = Math.max(0, R * R - x * x);
  return (x * x) / (R + Math.sqrt(underRoot));
}

/**
 * Small-distance parabolic approximation: h ≈ x^2 / (2R).
 */
export function calculateSmallAngleTangentDrop(
  horizontalDistanceM: number,
  radiusM = EARTH_MEAN_RADIUS_M
): number {
  const R = sanitizeMin(radiusM, 1);
  const x = Math.abs(Number.isFinite(horizontalDistanceM) ? horizontalDistanceM : 0);
  return (x * x) / (2 * R);
}

/**
 * Midpoint sagitta of a chord spanning total chord width L:
 * s = R - sqrt(R^2 - (L/2)^2) = (L/2)^2 / (R + sqrt(R^2 - (L/2)^2))
 */
export function calculateChordSagitta(
  chordWidthM: number,
  radiusM = EARTH_MEAN_RADIUS_M
): number {
  const R = sanitizeMin(radiusM, 1);
  const halfL = Math.min(Math.abs(Number.isFinite(chordWidthM) ? chordWidthM : 0) / 2, R);
  return calculateTangentDrop(halfL, R);
}

/**
 * Distance to the geometric horizon (and optional atmospheric refraction model).
 * Uses k as terrestrial refraction coefficient (0 = pure geometry, ~0.13 = standard atmosphere).
 * Effective radius R_eff = R / (1 - k).
 */
export function calculateHorizonDistance(
  observerHeightM: number,
  radiusM = EARTH_MEAN_RADIUS_M,
  refractionCoefficient = 0
): HorizonResult {
  const h = sanitizeMin(observerHeightM, 0);
  const R = sanitizeMin(radiusM, 1);
  const k = clamp(refractionCoefficient, -0.5, 0.5);
  const R_eff = R / (1 - k);

  const straightLineDistanceM = Math.sqrt(2 * R_eff * h + h * h);
  // tan(alpha) = sqrt(2Rh + h^2) / R avoids precision loss of acos(R/(R+h)) for small h
  const alphaRad = Math.atan2(straightLineDistanceM, R_eff);
  const surfaceArcDistanceM = R_eff * alphaRad;

  return {
    observerHeightM: h,
    effectiveRadiusM: R_eff,
    straightLineDistanceM,
    surfaceArcDistanceM,
    horizonDipAngleDeg: alphaRad * RAD_TO_DEG,
  };
}

/**
 * Exact spherical occlusion of a target ship of height shipHeightM at surface arc distance shipDistanceM.
 */
export function calculateShipOcclusion(input: ShipOcclusionInput): ShipOcclusionResult {
  const hObs = sanitizeMin(input.observerHeightM, 0);
  const D = sanitizeMin(input.shipDistanceM, 0);
  const shipHeightM = sanitizeMin(input.shipHeightM, 0.1);
  const R = sanitizeMin(input.radiusM ?? EARTH_MEAN_RADIUS_M, 1);
  const k = clamp(input.refractionCoefficient ?? 0, -0.5, 0.5);

  const horizon = calculateHorizonDistance(hObs, R, k);
  const R_eff = horizon.effectiveRadiusM;
  const alpha = horizon.horizonDipAngleDeg * DEG_TO_RAD;
  const theta = D / R_eff;

  if (theta <= alpha) {
    return {
      horizonDistanceM: horizon.straightLineDistanceM,
      horizonArcDistanceM: horizon.surfaceArcDistanceM,
      isBeyondHorizon: false,
      hiddenHeightM: 0,
      visibleHeightM: shipHeightM,
      visibilityPercent: 100,
      geometricDropBelowHorizonM: 0,
    };
  }

  const delta = theta - alpha;
  // If ship is past 90 degrees past the horizon point, the tangent ray diverges away forever
  let hiddenRawM: number;
  if (delta >= Math.PI / 2 - 1e-6) {
    hiddenRawM = Number.POSITIVE_INFINITY;
  } else {
    // R * (sec(delta) - 1) written stably as R * (2 * sin^2(delta/2) / cos(delta))
    const sinHalf = Math.sin(delta / 2);
    hiddenRawM = (R_eff * (2 * sinHalf * sinHalf)) / Math.cos(delta);
  }

  const hiddenHeightM = Math.min(shipHeightM, hiddenRawM);
  const visibleHeightM = Math.max(0, shipHeightM - hiddenHeightM);
  const visibilityPercent = (visibleHeightM / shipHeightM) * 100;

  return {
    horizonDistanceM: horizon.straightLineDistanceM,
    horizonArcDistanceM: horizon.surfaceArcDistanceM,
    isBeyondHorizon: true,
    hiddenHeightM,
    visibleHeightM,
    visibilityPercent,
    geometricDropBelowHorizonM: Number.isFinite(hiddenRawM) ? hiddenRawM : shipHeightM,
  };
}

/**
 * Solar zenith angle in degrees for a vertical stick and horizontal shadow on flat ground.
 */
export function calculateSolarZenithAngleDeg(
  shadowLengthM: number,
  stickHeightM: number
): number {
  const h = sanitizeMin(stickHeightM, 1e-6);
  const s = Number.isFinite(shadowLengthM) ? shadowLengthM : 0;
  return Math.atan2(s, h) * RAD_TO_DEG;
}

/**
 * Eratosthenes circumference estimate from meridional surface distance D (m)
 * and signed solar zenith angles (degrees) at two locations.
 * Returns null if angular difference is effectively zero.
 */
export function estimateCircumferenceEratosthenes(
  distanceM: number,
  zenithAngle1Deg: number,
  zenithAngle2Deg: number
): { deltaAngleDeg: number; circumferenceM: number; radiusM: number } | null {
  const D = sanitizeMin(distanceM, 0);
  if (!Number.isFinite(zenithAngle1Deg) || !Number.isFinite(zenithAngle2Deg)) {
    return null;
  }
  const deltaAngleDeg = Math.abs(zenithAngle1Deg - zenithAngle2Deg);
  if (deltaAngleDeg < 0.01 || D <= 0) {
    return null;
  }
  const circumferenceM = (360 * D) / deltaAngleDeg;
  const radiusM = circumferenceM / (2 * Math.PI);
  return { deltaAngleDeg, circumferenceM, radiusM };
}
