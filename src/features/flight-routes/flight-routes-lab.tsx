"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import {
  geoAzimuthalEquidistant,
  geoEquirectangular,
  geoGraticule10,
  geoMercator,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ScienceTooltip } from "@/components/ui/tooltip";
import {
  ExperimentLaboratory,
  type LearningMode,
} from "@/components/simulation/experiment-laboratory";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
import { EarthGlobe3D } from "@/components/graphics/earth-globe-3d";
import { CITIES, CITY_BY_ID } from "@/data/cities";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { getLandGeoJson } from "@/lib/geography/world-data";
import {
  calculateFlatDiskDistance,
  calculateGreatCircleDistance,
  calculateRhumbLine,
  interpolateGreatCirclePath,
  type GeoPoint,
} from "@/lib/science/geodesy";
import { formatCoordinates, formatLengthSI } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type MapProjectionType =
  | "mercator"
  | "equirectangular"
  | "azimuthal"
  | "orthographic";

export const FLIGHT_ROUTES_MATH: ExperimentMathSection = {
  summary:
    "The shortest path between two points on a sphere lies along a great circle—the intersection of the sphere with a plane through Earth's center. Flat maps bend great circles into curves because flattening a sphere introduces distortion.",
  formulas: [
    {
      label: "Haversine Great-Circle Distance",
      latex: "a = \\sin^2\\!\\left(\\frac{\\Delta\\phi}{2}\\right) + \\cos\\phi_1\\cos\\phi_2\\sin^2\\!\\left(\\frac{\\Delta\\lambda}{2}\\right), \\quad d = 2R\\,\\text{atan2}(\\sqrt{a}, \\sqrt{1-a})",
      description:
        "Computes spherical surface distance robustly across short spans, antimeridian crossings, and near-antipodal endpoints.",
    },
    {
      label: "Calibrated Azimuthal Flat-Disk Distance",
      latex: "r_i = R\\!\\left(\\frac{\\pi}{2} - \\phi_i\\right), \\quad d_{\\text{disk}} = \\sqrt{r_1^2 + r_2^2 - 2r_1 r_2 \\cos(\\Delta\\lambda)}",
      description:
        "Euclidean chord distance on a North-Pole-centered azimuthal equidistant flat disk calibrated to true meridional scale.",
    },
  ],
  variables: [
    { symbol: "φ₁, φ₂", meaning: "Departure and destination latitudes", unit: "radians" },
    { symbol: "λ₁, λ₂", meaning: "Departure and destination longitudes", unit: "radians" },
    { symbol: "d", meaning: "Spherical great-circle surface distance", unit: "km" },
    { symbol: "d_disk", meaning: "Flat-disk hypothesis distance", unit: "km" },
  ],
  assumptions: [
    "Great-circle calculations use spherical mean radius R = 6,371 km (within ~0.5% of WGS84 ellipsoidal geodesics).",
    "Route examples illustrate geographical geometry, not active airline schedules or air-traffic corridors.",
    "Illustrative flight durations assume a constant 880 km/h cruise speed with zero wind or climb/descent overhead.",
  ],
  workedExample:
    "Between Sydney (−33.87°, 151.21°) and Santiago (−33.45°, −70.67°), spherical great-circle distance is ~11,351 km. On a North-Pole-centered flat-disk model calibrated to north–south distances, the straight planar distance exceeds 26,000 km.",
};

const ROUTE_PRESETS = [
  { id: "syd-scl", label: "Sydney → Santiago", from: "sydney", to: "santiago" },
  { id: "jnb-per", label: "Johannesburg → Perth", from: "johannesburg", to: "perth" },
  { id: "nyc-tyo", label: "New York → Tokyo", from: "new-york", to: "tokyo" },
  { id: "lon-lax", label: "London → Los Angeles", from: "london", to: "los-angeles" },
  { id: "aga-dxb", label: "Agadir → Dubai", from: "agadir", to: "dubai" },
  { id: "bue-cpt", label: "Buenos Aires → Cape Town", from: "buenos-aires", to: "cape-town" },
];

export function FlightRoutesLab() {
  const experiment = EXPERIMENT_BY_SLUG["flight-routes"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const [fromPoint, setFromPoint] = useState<{ label: string; lat: number; lon: number }>({
    label: "Sydney",
    lat: CITY_BY_ID["sydney"].lat,
    lon: CITY_BY_ID["sydney"].lon,
  });
  const [toPoint, setToPoint] = useState<{ label: string; lat: number; lon: number }>({
    label: "Santiago",
    lat: CITY_BY_ID["santiago"].lat,
    lon: CITY_BY_ID["santiago"].lon,
  });
  const [clickTarget, setClickTarget] = useState<"from" | "to">("to");
  const [projectionType, setProjectionType] =
    useState<MapProjectionType>("mercator");
  const [progress, setProgress] = useState(0.35);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showGreatCircle, setShowGreatCircle] = useState(true);
  const [showRhumbLine, setShowRhumbLine] = useState(true);
  const [compareFlatDisk, setCompareFlatDisk] = useState(true);
  const [cruiseSpeedKmh, setCruiseSpeedKmh] = useState(880);
  const [showAnnotations, setShowAnnotations] = useState(true);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setProgress((prev) => (prev + dt * 0.14) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const selectPreset = (fromId: string, toId: string) => {
    const f = CITY_BY_ID[fromId];
    const t = CITY_BY_ID[toId];
    if (!f || !t) return;
    setFromPoint({ label: f.name, lat: f.lat, lon: f.lon });
    setToPoint({ label: t.name, lat: t.lat, lon: t.lon });
    setProgress(0);
  };

  const handleModeChange = (nextMode: LearningMode) => {
    setMode(nextMode);
    if (nextMode === "guided") {
      setIsPlaying(false);
      applyGuidedStep(0);
    }
  };

  const applyGuidedStep = (idx: number) => {
    setActiveStepIndex(idx);
    if (idx === 0) {
      selectPreset("london", "los-angeles");
      setProjectionType("mercator");
      setShowRhumbLine(true);
    } else if (idx === 1) {
      selectPreset("new-york", "tokyo");
      setProjectionType("mercator");
    } else if (idx === 2) {
      selectPreset("sydney", "santiago");
      setProjectionType("azimuthal");
      setCompareFlatDisk(true);
    } else {
      setProjectionType("orthographic");
    }
  };

  const handleReset = useCallback(() => {
    setIsPlaying(true);
    setMode("explore");
    setActiveStepIndex(0);
    selectPreset("sydney", "santiago");
    setProjectionType("mercator");
    setShowGreatCircle(true);
    setShowRhumbLine(true);
    setCompareFlatDisk(true);
    setCruiseSpeedKmh(880);
    setShowAnnotations(true);
  }, []);

  const gcResult = calculateGreatCircleDistance(
    fromPoint.lat,
    fromPoint.lon,
    toPoint.lat,
    toPoint.lon
  );
  const gcPath = useMemo(
    () =>
      interpolateGreatCirclePath(
        fromPoint.lat,
        fromPoint.lon,
        toPoint.lat,
        toPoint.lon,
        96
      ),
    [fromPoint, toPoint]
  );
  const rhumbResult = useMemo(
    () =>
      calculateRhumbLine(
        fromPoint.lat,
        fromPoint.lon,
        toPoint.lat,
        toPoint.lon
      ),
    [fromPoint, toPoint]
  );
  const flatDiskDistanceM = calculateFlatDiskDistance(
    fromPoint.lat,
    fromPoint.lon,
    toPoint.lat,
    toPoint.lon
  );

  // Current animated airplane coordinates along the great-circle path
  const planeIdx = Math.min(
    gcPath.length - 1,
    Math.max(0, Math.floor(progress * (gcPath.length - 1)))
  );
  const planePoint: GeoPoint = gcPath[planeIdx] ?? fromPoint;

  // Build 2D D3 map projection
  const mapView = useMemo(() => {
    const w = 620;
    const h = 320;
    const land = getLandGeoJson();
    const proj =
      projectionType === "mercator"
        ? geoMercator()
            .scale(92)
            .translate([w / 2, h / 2 + 28])
        : projectionType === "equirectangular"
        ? geoEquirectangular()
            .scale(98)
            .translate([w / 2, h / 2])
        : projectionType === "azimuthal"
        ? geoAzimuthalEquidistant()
            .rotate([0, -90])
            .scale(48)
            .translate([w / 2, h / 2])
        : geoOrthographic()
            .rotate([
              -(fromPoint.lon + toPoint.lon) / 2,
              -(fromPoint.lat + toPoint.lat) / 2,
            ])
            .scale(142)
            .translate([w / 2, h / 2])
            .clipAngle(90);

    const path = geoPath(proj);
    const gcGeoPath =
      path({
        type: "LineString",
        coordinates: gcPath.map((pt) => [pt.lon, pt.lat]),
      }) ?? "";
    const rhumbGeoPath =
      path({
        type: "LineString",
        coordinates: rhumbResult.points.map((pt) => [pt.lon, pt.lat]),
      }) ?? "";

    const pFrom = proj([fromPoint.lon, fromPoint.lat]);
    const pTo = proj([toPoint.lon, toPoint.lat]);
    const pPlane = proj([planePoint.lon, planePoint.lat]);

    return {
      w,
      h,
      proj,
      spherePath: path({ type: "Sphere" }) ?? "",
      landPath: path(land) ?? "",
      graticulePath: path(geoGraticule10()) ?? "",
      gcGeoPath,
      rhumbGeoPath,
      pFrom,
      pTo,
      pPlane,
    };
  }, [projectionType, gcPath, rhumbResult, fromPoint, toPoint, planePoint]);

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * mapView.w;
    const y = ((e.clientY - rect.top) / rect.height) * mapView.h;
    const inv = mapView.proj.invert?.([x, y]);
    if (!inv || !Number.isFinite(inv[0]) || !Number.isFinite(inv[1])) return;
    const [lon, lat] = inv;
    if (lat < -89 || lat > 89) return;
    const label = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? "E" : "W"}`;
    if (clickTarget === "from") {
      setFromPoint({ label, lat, lon });
    } else {
      setToPoint({ label, lat, lon });
    }
  };

  const illustrativeHours = gcResult.distanceM / 1000 / cruiseSpeedKmh;

  const measurements = [
    {
      label: "Great-Circle Distance",
      value: formatLengthSI(gcResult.distanceM, 0),
      accent: "primary" as const,
      note: gcResult.isAntipodal
        ? "Antipodal: infinite equal routes"
        : `Angular sep: ${gcResult.angularSeparationDeg.toFixed(1)}°`,
    },
    {
      label: "Rhumb Line Distance",
      value: formatLengthSI(rhumbResult.distanceM, 0),
      note: `Constant bearing: ${rhumbResult.bearingDeg.toFixed(0)}°`,
    },
    {
      label: "N-Pole Flat-Disk Hypothesis",
      value: compareFlatDisk
        ? formatLengthSI(flatDiskDistanceM, 0)
        : "Comparison off",
      accent: "highlight" as const,
      note: compareFlatDisk
        ? `${((flatDiskDistanceM / Math.max(1, gcResult.distanceM)) * 100 - 100).toFixed(0)}% vs. globe`
        : undefined,
    },
    {
      label: "Departure",
      value: fromPoint.label,
      note: formatCoordinates(fromPoint.lat, fromPoint.lon, 1),
    },
    {
      label: "Destination",
      value: toPoint.label,
      note: formatCoordinates(toPoint.lat, toPoint.lon, 1),
    },
    {
      label: "Illustrative Travel Time",
      value: `~${illustrativeHours.toFixed(1)} h`,
      note: `At ${cruiseSpeedKmh} km/h (not a schedule)`,
    },
  ];

  return (
    <ExperimentShell
      experiment={experiment}
      activeStepIndex={mode === "guided" ? activeStepIndex : undefined}
      onSelectGuidedStep={(idx) => {
        setMode("guided");
        applyGuidedStep(idx);
      }}
      math={FLIGHT_ROUTES_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          {fromPoint.label} → {toPoint.label}: Globe great-circle ={" "}
          <strong>{formatLengthSI(gcResult.distanceM, 0)}</strong> vs. Rhumb line
          = {formatLengthSI(rhumbResult.distanceM, 0)} vs. Flat-disk hypothesis ={" "}
          <strong>{formatLengthSI(flatDiskDistanceM, 0)}</strong>.
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Select a route preset or click on the 2D map or 3D globe to place points, then switch map projections to compare distortion."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={applyGuidedStep}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          setProgress(0);
          setIsPlaying(true);
        }}
        onReset={handleReset}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((s) => !s)}
        measurements={measurements}
        measurementColumns={3}
        darkCanvas
        legend={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-highlight" /> Great circle (shortest on sphere)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-sunlight" /> Rhumb line (constant compass bearing)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sunlight" /> Animated route marker
            </span>
          </div>
        }
        visualization={
          <div className="grid h-full w-full grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-white/10">
            {/* Synchronized 3D Globe */}
            <div className="relative min-h-[290px]">
              <span className="pointer-events-none absolute top-2.5 left-3 z-10 rounded bg-[#09131F]/80 px-2 py-0.5 font-mono text-[10px] text-white/80">
                1. Interactive 3D Globe
              </span>
              <EarthGlobe3D
                ambientIntensity={0.68}
                showEquator
                showGraticule
                pins={[
                  {
                    id: "from",
                    label: fromPoint.label,
                    lat: fromPoint.lat,
                    lon: fromPoint.lon,
                    color: "#74A68C",
                  },
                  {
                    id: "to",
                    label: toPoint.label,
                    lat: toPoint.lat,
                    lon: toPoint.lon,
                    color: "#D97745",
                  },
                ]}
                arcPoints={showGreatCircle ? gcPath : []}
                animatedMarker={planePoint}
                fallbackCenterLat={(fromPoint.lat + toPoint.lat) / 2}
                fallbackCenterLon={(fromPoint.lon + toPoint.lon) / 2}
                onSelectLatLon={(lat, lon) => {
                  const label = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"}`;
                  if (clickTarget === "from") setFromPoint({ label, lat, lon });
                  else setToPoint({ label, lat, lon });
                }}
              />
            </div>

            {/* Synchronized 2D Projected Map */}
            <div className="relative flex flex-col items-center justify-center bg-[#0B1726] p-3">
              <div className="flex w-full items-center justify-between mb-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/75">
                  2. 2D Projection ({projectionType})
                </span>
                <span className="font-mono text-[10px] text-sunlight">
                  Click map to set {clickTarget === "from" ? "Departure" : "Destination"}
                </span>
              </div>
              <svg
                viewBox={`0 0 ${mapView.w} ${mapView.h}`}
                onClick={handleMapClick}
                className="w-full max-h-[340px] cursor-crosshair rounded border border-white/10"
                role="img"
                aria-label={`2D ${projectionType} map showing route between ${fromPoint.label} and ${toPoint.label}`}
              >
                <path d={mapView.spherePath} fill="#1E4F88" />
                <path
                  d={mapView.graticulePath}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth={0.6}
                />
                <path
                  d={mapView.landPath}
                  fill="#74A68C"
                  stroke="#55856B"
                  strokeWidth={0.6}
                />

                {showRhumbLine && mapView.rhumbGeoPath && (
                  <path
                    d={mapView.rhumbGeoPath}
                    fill="none"
                    stroke="#E9B949"
                    strokeWidth={1.6}
                    strokeDasharray="5 4"
                  />
                )}
                {showGreatCircle && mapView.gcGeoPath && (
                  <path
                    d={mapView.gcGeoPath}
                    fill="none"
                    stroke="#D97745"
                    strokeWidth={2.4}
                  />
                )}

                {mapView.pFrom && (
                  <g transform={`translate(${mapView.pFrom[0]}, ${mapView.pFrom[1]})`}>
                    <circle r={5} fill="#74A68C" stroke="#FFFFFF" strokeWidth={1.5} />
                    {showAnnotations && (
                      <text x={7} y={-6} fill="#FFFFFF" fontSize="9.5" fontFamily="var(--font-mono)">
                        {fromPoint.label}
                      </text>
                    )}
                  </g>
                )}

                {mapView.pTo && (
                  <g transform={`translate(${mapView.pTo[0]}, ${mapView.pTo[1]})`}>
                    <circle r={5} fill="#D97745" stroke="#FFFFFF" strokeWidth={1.5} />
                    {showAnnotations && (
                      <text x={7} y={11} fill="#FFFFFF" fontSize="9.5" fontFamily="var(--font-mono)">
                        {toPoint.label}
                      </text>
                    )}
                  </g>
                )}

                {mapView.pPlane && (
                  <circle
                    cx={mapView.pPlane[0]}
                    cy={mapView.pPlane[1]}
                    r={4.5}
                    fill="#E9B949"
                    stroke="#09131F"
                    strokeWidth={1.2}
                  />
                )}
              </svg>
              <p className="mt-2 text-[11px] text-white/65 leading-snug">
                {projectionType === "azimuthal"
                  ? "Azimuthal Equidistant (North-Pole centered): notice how southern continents stretch into wide rings—a flat-disk model of this projection mispredicts southern distances."
                  : "Notice how a flat projection distorts curved great circles compared with the 3D sphere on the left."}
              </p>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">
                Route Presets
              </p>
              <div className="grid grid-cols-1 gap-1">
                {ROUTE_PRESETS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => selectPreset(r.from, r.to)}
                    className="rounded border border-border bg-background px-2.5 py-1.5 text-left text-xs hover:border-primary cursor-pointer"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium block">From City</span>
                <select
                  value={
                    CITIES.find((c) => c.name === fromPoint.label)?.id ?? ""
                  }
                  onChange={(e) => {
                    const c = CITY_BY_ID[e.target.value];
                    if (c) setFromPoint({ label: c.name, lat: c.lat, lon: c.lon });
                  }}
                  className="w-full rounded border border-border bg-background px-2 py-1.5"
                >
                  <option value="">Custom</option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium block">To City</span>
                <select
                  value={CITIES.find((c) => c.name === toPoint.label)?.id ?? ""}
                  onChange={(e) => {
                    const c = CITY_BY_ID[e.target.value];
                    if (c) setToPoint({ label: c.name, lat: c.lat, lon: c.lon });
                  }}
                  className="w-full rounded border border-border bg-background px-2 py-1.5"
                >
                  <option value="">Custom</option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  const prevFrom = fromPoint;
                  setFromPoint(toPoint);
                  setToPoint(prevFrom);
                }}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                Swap Endpoints
              </Button>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-medium">Map Click Sets:</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setClickTarget("from")}
                  className={`rounded border px-2 py-1.5 cursor-pointer ${
                    clickTarget === "from"
                      ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                      : "border-border bg-background"
                  }`}
                >
                  Departure
                </button>
                <button
                  type="button"
                  onClick={() => setClickTarget("to")}
                  className={`rounded border px-2 py-1.5 cursor-pointer ${
                    clickTarget === "to"
                      ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                      : "border-border bg-background"
                  }`}
                >
                  Destination
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-xs border-t border-border pt-3">
              <label htmlFor="proj-select" className="font-medium block">
                2D Map Projection
              </label>
              <select
                id="proj-select"
                value={projectionType}
                onChange={(e) =>
                  setProjectionType(e.target.value as MapProjectionType)
                }
                className="w-full rounded border border-border bg-background px-2.5 py-2"
              >
                <option value="mercator">Mercator</option>
                <option value="equirectangular">Equirectangular</option>
                <option value="azimuthal">Azimuthal Equidistant (N-Pole)</option>
                <option value="orthographic">Orthographic (Globe Face)</option>
              </select>
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-xs">
              <div className="flex justify-between">
                <label htmlFor="speed-slider">Assumed Speed</label>
                <span className="font-mono text-muted">
                  {cruiseSpeedKmh} km/h
                </span>
              </div>
              <Slider
                id="speed-slider"
                label="Illustrative cruise speed"
                min={500}
                max={1100}
                step={20}
                value={[cruiseSpeedKmh]}
                onValueChange={([v]) => setCruiseSpeedKmh(v)}
              />

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show great-circle path</span>
                <Switch
                  checked={showGreatCircle}
                  onCheckedChange={setShowGreatCircle}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show rhumb line</span>
                <Switch
                  checked={showRhumbLine}
                  onCheckedChange={setShowRhumbLine}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="flex items-center gap-1">
                  Compare flat-disk model
                  <ScienceTooltip
                    term="Flat-disk distance test"
                    explanation="Calibrates a North-Pole flat disk to true north–south distances and computes straight planar chord lengths between cities."
                  />
                </span>
                <Switch
                  checked={compareFlatDisk}
                  onCheckedChange={setCompareFlatDisk}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
