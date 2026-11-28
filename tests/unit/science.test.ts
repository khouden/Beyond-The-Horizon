import { describe, expect, it } from "vitest";
import {
  EARTH_MEAN_RADIUS_M,
  STANDARD_GRAVITY_MPS2,
} from "@/lib/science/constants";
import {
  calculateChordSagitta,
  calculateHorizonDistance,
  calculateShipOcclusion,
  calculateSmallAngleTangentDrop,
  calculateSolarZenithAngleDeg,
  calculateTangentDrop,
  estimateCircumferenceEratosthenes,
} from "@/lib/science/geometry";
import {
  calculateCelestialPoleAltitudes,
  calculateCitySolarIllumination,
  calculateLunarEclipseGeometry,
  calculateStellarAltAz,
} from "@/lib/science/astronomy";
import {
  calculateFlatDiskDistance,
  calculateGreatCircleDistance,
  interpolateGreatCirclePath,
} from "@/lib/science/geodesy";
import {
  calculateGravitationalAcceleration,
  stepRadialFreeFall,
} from "@/lib/science/gravity";

describe("Earth Scale & Curvature Geometry", () => {
  it("computes tangent drop at 1 km to be approximately 7.85 cm", () => {
    const dropM = calculateTangentDrop(1000);
    expect(dropM).toBeCloseTo(0.07848, 4);
    const approxM = calculateSmallAngleTangentDrop(1000);
    expect(Math.abs(dropM - approxM)).toBeLessThan(1e-6);
  });

  it("handles numerically tiny distances without precision collapse", () => {
    const drop5m = calculateTangentDrop(2.5);
    expect(drop5m).toBeGreaterThan(0);
    expect(drop5m).toBeCloseTo((2.5 * 2.5) / (2 * EARTH_MEAN_RADIUS_M), 12);
  });

  it("computes chord sagitta distinct from full-width tangent drop", () => {
    const sagitta = calculateChordSagitta(2000); // half-width = 1000 m
    const tangent1km = calculateTangentDrop(1000);
    expect(sagitta).toBeCloseTo(tangent1km, 8);
    expect(calculateTangentDrop(2000)).toBeCloseTo(4 * sagitta, 4);
  });
});

describe("Horizon & Ship Occlusion", () => {
  it("computes horizon distance at 1.7 m eye height as ~4.65 km without refraction", () => {
    const res = calculateHorizonDistance(1.7);
    expect(res.straightLineDistanceM / 1000).toBeCloseTo(4.654, 2);
    expect(res.surfaceArcDistanceM / 1000).toBeCloseTo(4.654, 2);
  });

  it("keeps ship completely visible inside the horizon", () => {
    const res = calculateShipOcclusion({
      observerHeightM: 2,
      shipDistanceM: 3000,
      shipHeightM: 25,
    });
    expect(res.isBeyondHorizon).toBe(false);
    expect(res.hiddenHeightM).toBe(0);
    expect(res.visibleHeightM).toBe(25);
    expect(res.visibilityPercent).toBe(100);
  });

  it("occludes the lower hull geometrically beyond the horizon", () => {
    const res = calculateShipOcclusion({
      observerHeightM: 1.7,
      shipDistanceM: 20_000,
      shipHeightM: 30,
    });
    expect(res.isBeyondHorizon).toBe(true);
    expect(res.hiddenHeightM).toBeGreaterThan(15);
    expect(res.hiddenHeightM).toBeLessThan(22);
    expect(res.visibleHeightM).toBeCloseTo(30 - res.hiddenHeightM, 6);
  });
});

describe("Eratosthenes Shadow Geometry", () => {
  it("computes solar zenith angle from stick height and shadow length", () => {
    const angle = calculateSolarZenithAngleDeg(0.1264, 1.0);
    expect(angle).toBeCloseTo(7.2, 1);
  });

  it("estimates 40,000 km circumference for 800 km and 7.2 deg", () => {
    const res = estimateCircumferenceEratosthenes(800_000, 7.2, 0);
    expect(res).not.toBeNull();
    expect(res!.circumferenceM / 1000).toBeCloseTo(40_000, 3);
  });

  it("prevents division by zero when angular difference is zero", () => {
    expect(estimateCircumferenceEratosthenes(800_000, 5.0, 5.0)).toBeNull();
  });
});

describe("Astronomy: Day/Night, Stars, and Lunar Eclipse", () => {
  it("places day/night terminator symmetrically on March equinox", () => {
    // At 12:00 UTC, prime meridian (lon 0) is near solar noon
    const londonNoon = calculateCitySolarIllumination(51.5, 0, 12, 80);
    expect(londonNoon.isDaylight).toBe(true);
    expect(londonNoon.daylightDurationHours).toBeCloseTo(12, 0);

    // Opposite longitude (180 E) is near midnight
    const pacificMidnight = calculateCitySolarIllumination(0, 180, 12, 80);
    expect(pacificMidnight.isDaylight).toBe(false);
    expect(pacificMidnight.solarElevationDeg).toBeLessThan(-80);
  });

  it("computes north celestial pole altitude equal to 45 deg at 45 deg N", () => {
    const poles = calculateCelestialPoleAltitudes(45);
    expect(poles.northPoleAltitudeDeg).toBe(45);
    expect(poles.southPoleAltitudeDeg).toBe(-45);
  });

  it("computes Polaris slightly offset from exact 90 deg pole", () => {
    // At 45 N, Polaris (dec 89.2641) spans between 44.26 deg and 45.74 deg
    const high = calculateStellarAltAz(45, 89.2641, 0);
    const low = calculateStellarAltAz(45, 89.2641, 180);
    expect(high.altitudeDeg).toBeCloseTo(45.74, 1);
    expect(low.altitudeDeg).toBeCloseTo(44.26, 1);
  });

  it("detects total vs none lunar eclipse based on phase and inclination", () => {
    const total = calculateLunarEclipseGeometry(0, 0);
    expect(total.phase).toBe("total");
    expect(total.umbraCoverageFraction).toBeCloseTo(1, 2);

    const missed = calculateLunarEclipseGeometry(0, 5.145);
    expect(missed.phase).toBe("none");
    expect(missed.umbraCoverageFraction).toBe(0);
  });
});

describe("Geodesy: Great Circles & Flat-Disk Calibration", () => {
  it("computes quarter-circle great-circle distance as ~10,008 km", () => {
    const q = calculateGreatCircleDistance(0, 0, 90, 0);
    expect(q.distanceM / 1000).toBeCloseTo(10_007.54, 0);
    expect(q.angularSeparationDeg).toBeCloseTo(90, 6);
  });

  it("handles identical, antimeridian, and antipodal points cleanly", () => {
    const same = calculateGreatCircleDistance(30.4, -9.6, 30.4, -9.6);
    expect(same.isIdentical).toBe(true);
    expect(same.distanceM).toBe(0);

    const antiMeridian = calculateGreatCircleDistance(0, 179, 0, -179);
    expect(antiMeridian.angularSeparationDeg).toBeCloseTo(2, 4);

    const antipodal = calculateGreatCircleDistance(30, 10, -30, -170);
    expect(antipodal.isAntipodal).toBe(true);
    const path = interpolateGreatCirclePath(30, 10, -30, -170, 20);
    expect(path.length).toBe(21);
    expect(Number.isNaN(path[10].lat)).toBe(false);
  });

  it("shows azimuthal flat-disk model stretching Southern Hemisphere routes", () => {
    // Sydney (-33.87, 151.21) -> Santiago (-33.45, -70.67)
    const globe = calculateGreatCircleDistance(-33.87, 151.21, -33.45, -70.67);
    const flatDisk = calculateFlatDiskDistance(-33.87, 151.21, -33.45, -70.67);
    expect(globe.distanceM / 1000).toBeCloseTo(11_350, -2);
    expect(flatDisk).toBeGreaterThan(globe.distanceM * 2);
  });
});

describe("Gravity: Inverse-Square & Radial Free-Fall", () => {
  it("computes ~1/4 surface gravity at r = 2R (altitude = R)", () => {
    const surface = calculateGravitationalAcceleration(0);
    const doubleR = calculateGravitationalAcceleration(EARTH_MEAN_RADIUS_M);
    expect(surface.accelerationMps2).toBeCloseTo(STANDARD_GRAVITY_MPS2, 1);
    expect(doubleR.ratioToSurface).toBeCloseTo(0.25, 4);
  });

  it("stops falling object at Earth's surface", () => {
    const step = stepRadialFreeFall(0.5, -10, 0.1);
    expect(step.landed).toBe(true);
    expect(step.altitudeM).toBe(0);
    expect(step.radialVelocityMps).toBe(0);
  });
});
