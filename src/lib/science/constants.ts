/**
 * Shared physical and astronomical constants for Beyond the Horizon.
 * All internal calculations use SI units (meters, kilograms, seconds, radians)
 * unless a function explicitly names degrees in its signature.
 */

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

/** Mean spherical Earth radius in meters (IUGG R1 = 6,371,000 m). */
export const EARTH_MEAN_RADIUS_M = 6_371_000;

/** WGS84 equatorial semi-major axis in meters. */
export const EARTH_EQUATORIAL_RADIUS_M = 6_378_137;

/** WGS84 polar semi-minor axis in meters. */
export const EARTH_POLAR_RADIUS_M = 6_356_752.3142;

/** Approximate equatorial diameter in meters (2 * 6,378,137 m ≈ 12,756 km). */
export const EARTH_EQUATORIAL_DIAMETER_M = 12_756_274;

/** Approximate mean spherical diameter in meters (2 * 6,371,000 m = 12,742 km). */
export const EARTH_MEAN_DIAMETER_M = 12_742_000;

/** Approximate equatorial circumference in meters (≈ 40,075 km). */
export const EARTH_EQUATORIAL_CIRCUMFERENCE_M = 2 * Math.PI * EARTH_EQUATORIAL_RADIUS_M;

/** Approximate meridional circumference in meters (≈ 40,008 km). */
export const EARTH_MERIDIONAL_CIRCUMFERENCE_M = 40_007_863;

/** Earth mass in kilograms (≈ 5.972 × 10^24 kg). */
export const EARTH_MASS_KG = 5.9722e24;

/** Newtonian gravitational constant in m^3 kg^-1 s^-2 (CODATA). */
export const GRAVITATIONAL_CONSTANT = 6.6743e-11;

/** Standard conventional gravitational acceleration in m/s^2. */
export const STANDARD_GRAVITY_MPS2 = 9.80665;

/** Earth's mean axial obliquity in degrees. */
export const EARTH_AXIAL_TILT_DEG = 23.4393;

/** Mean orbital inclination of the Moon relative to the ecliptic in degrees. */
export const MOON_ORBITAL_INCLINATION_DEG = 5.145;

/** Mean solar day duration in hours. */
export const MEAN_SOLAR_DAY_HOURS = 24;

/** Clamp a numeric value to [min, max]. Falls back to min if non-finite. */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/** Clamp a value into [-1, 1] before passing to inverse trigonometric functions. */
export function clampUnit(value: number): number {
  return clamp(value, -1, 1);
}

/** Ensure a value is finite and at least minValue. */
export function sanitizeMin(value: number, minValue = 0): number {
  if (!Number.isFinite(value)) return minValue;
  return Math.max(minValue, value);
}
