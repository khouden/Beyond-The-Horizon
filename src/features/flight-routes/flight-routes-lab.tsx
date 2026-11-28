"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Pause, Plane } from "lucide-react";
import {
  geoAzimuthalEquidistant,
  geoEquirectangular,
  geoMercator,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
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
} from "@/lib/science/geodesy";
import { formatLengthSI } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type MapProjectionType =
  | "mercator"
  | "equirectangular"
  | "azimuthal"
  | "orthographic";

export const FLIGHT_ROUTES_MATH: ExperimentMathSection = {
  summary:
    "The shortest route between two cities on a globe follows a great circle. When you flatten a round globe onto paper, those straight globe routes appear curved.",
  formulas: [
    {
      label: "Great-Circle Distance (Haversine)",
      latex:
        "a = \\sin^2\\!\\left(\\frac{\\Delta\\phi}{2}\\right) + \\cos\\phi_1\\cos\\phi_2\\sin^2\\!\\left(\\frac{\\Delta\\lambda}{2}\\right), \\quad d = 2R\\,\\text{atan2}(\\sqrt{a}, \\sqrt{1-a})",
      description: "Computes exact shortest surface distance on a sphere.",
    },
    {
      label: "North-Pole Flat-Disk Distance",
      latex:
        "r_i = R\\!\\left(\\frac{\\pi}{2} - \\phi_i\\right), \\quad d_{\\text{disk}} = \\sqrt{r_1^2 + r_2^2 - 2r_1 r_2 \\cos(\\Delta\\lambda)}",
      description:
        "Over-predicts southern routes like Sydney–Santiago by more than double.",
    },
  ],
  variables: [
    { symbol: "φ, λ", meaning: "Latitude & longitude", unit: "radians" },
    { symbol: "d", meaning: "Great-circle distance", unit: "km" },
  ],
  assumptions: [
    "Uses spherical mean radius R = 6,371 km (within ~0.5% of WGS84).",
    "Routes illustrate geometry, not active airline schedules.",
  ],
  workedExample:
    "Sydney → Santiago spans ~11,351 km on the globe, vs. over 26,000 km on a calibrated North-Pole flat-disk map.",
};

const QUICK_ROUTES = [
  { label: "Sydney → Santiago", from: "sydney", to: "santiago" },
  { label: "New York → Tokyo", from: "new-york", to: "tokyo" },
  { label: "London → Los Angeles", from: "london", to: "los-angeles" },
];

export function FlightRoutesLab() {
  const experiment = EXPERIMENT_BY_SLUG["flight-routes"];
  const reducedMotion = useReducedMotion();

  const [fromPoint, setFromPoint] = useState({
    label: "Sydney",
    lat: CITY_BY_ID["sydney"].lat,
    lon: CITY_BY_ID["sydney"].lon,
  });
  const [toPoint, setToPoint] = useState({
    label: "Santiago",
    lat: CITY_BY_ID["santiago"].lat,
    lon: CITY_BY_ID["santiago"].lon,
  });
  const [projectionType, setProjectionType] =
    useState<MapProjectionType>("mercator");
  const [progress, setProgress] = useState(0.4);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasFlown, setHasFlown] = useState(false);
  const [showRhumbLine, setShowRhumbLine] = useState(false);
  const [compareFlatDisk, setCompareFlatDisk] = useState(false);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setProgress((prev) => {
        const next = prev + dt * 0.25;
        if (next >= 1) {
          setIsPlaying(false);
          setHasFlown(true);
          return 1;
        }
        return next;
      });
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
    setIsPlaying(!reducedMotion);
    if (reducedMotion) setHasFlown(true);
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setHasFlown(false);
    setFromPoint({
      label: "Sydney",
      lat: CITY_BY_ID["sydney"].lat,
      lon: CITY_BY_ID["sydney"].lon,
    });
    setToPoint({
      label: "Santiago",
      lat: CITY_BY_ID["santiago"].lat,
      lon: CITY_BY_ID["santiago"].lon,
    });
    setProjectionType("mercator");
    setProgress(0.4);
    setShowRhumbLine(false);
    setCompareFlatDisk(false);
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
  const flatDiskM = calculateFlatDiskDistance(
    fromPoint.lat,
    fromPoint.lon,
    toPoint.lat,
    toPoint.lon
  );

  const planeIdx = Math.min(
    gcPath.length - 1,
    Math.max(0, Math.floor(progress * (gcPath.length - 1)))
  );
  const planePoint = gcPath[planeIdx] ?? fromPoint;

  const mapView = useMemo(() => {
    const w = 560;
    const h = 300;
    const land = getLandGeoJson();
    const proj =
      projectionType === "mercator"
        ? geoMercator().scale(84).translate([w / 2, h / 2 + 24])
        : projectionType === "equirectangular"
        ? geoEquirectangular().scale(88).translate([w / 2, h / 2])
        : projectionType === "azimuthal"
        ? geoAzimuthalEquidistant()
            .rotate([0, -90])
            .scale(44)
            .translate([w / 2, h / 2])
        : geoOrthographic()
            .rotate([
              -(fromPoint.lon + toPoint.lon) / 2,
              -(fromPoint.lat + toPoint.lat) / 2,
            ])
            .scale(130)
            .translate([w / 2, h / 2])
            .clipAngle(90);

    const path = geoPath(proj);
    return {
      w,
      h,
      spherePath: path({ type: "Sphere" }) ?? "",
      landPath: path(land) ?? "",
      gcGeoPath:
        path({
          type: "LineString",
          coordinates: gcPath.map((pt) => [pt.lon, pt.lat]),
        }) ?? "",
      rhumbGeoPath:
        path({
          type: "LineString",
          coordinates: rhumbResult.points.map((pt) => [pt.lon, pt.lat]),
        }) ?? "",
      pFrom: proj([fromPoint.lon, fromPoint.lat]),
      pTo: proj([toPoint.lon, toPoint.lat]),
      pPlane: proj([planePoint.lon, planePoint.lat]),
    };
  }, [projectionType, gcPath, rhumbResult, fromPoint, toPoint, planePoint]);

  return (
    <ExperimentShell
      experiment={experiment}
      math={FLIGHT_ROUTES_MATH}
      liveMathResult={
        <p>
          {fromPoint.label} → {toPoint.label}:{" "}
          <strong>{formatLengthSI(gcResult.distanceM, 0)}</strong> on the globe
          {compareFlatDisk
            ? ` (vs. ${formatLengthSI(flatDiskM, 0)} on a North-Pole flat-disk map)`
            : ""}
          .
        </p>
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage="Pick any two cities and tap Fly! Watch the curved path on the flat map match the straight arc on the globe."
        discovered={hasFlown}
        discoveryTitle={experiment.discoveryTitle}
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        darkCanvas
        topOverlay={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display rounded-full bg-[#65C995] px-4 py-1 text-base sm:text-xl font-extrabold text-foreground shadow-sm">
              {formatLengthSI(gcResult.distanceM, 0)}
            </span>
            {compareFlatDisk && (
              <span className="rounded-full bg-[#FF9566] px-3 py-1 text-xs font-bold text-white">
                Flat-disk guess: {formatLengthSI(flatDiskM, 0)}
              </span>
            )}
          </div>
        }
        visualization={
          <div className="grid h-full w-full grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/10 bg-space">
            {/* 3D Globe */}
            <div className="h-[290px] sm:h-[380px] lg:h-[450px] pt-10">
              <EarthGlobe3D
                ambientIntensity={0.68}
                showGraticule={false}
                cameraPosition={[0.35, 0.85, 5.1]}
                pins={[
                  { id: "from", label: fromPoint.label, lat: fromPoint.lat, lon: fromPoint.lon, color: "#65C995" },
                  { id: "to", label: toPoint.label, lat: toPoint.lat, lon: toPoint.lon, color: "#FF9566" },
                ]}
                arcPoints={gcPath}
                animatedMarker={planePoint}
                fallbackCenterLat={(fromPoint.lat + toPoint.lat) / 2}
                fallbackCenterLon={(fromPoint.lon + toPoint.lon) / 2}
                onSelectLatLon={(lat, lon) => {
                  setToPoint({
                    label: `${Math.abs(lat).toFixed(0)}°${lat >= 0 ? "N" : "S"}`,
                    lat,
                    lon,
                  });
                }}
              />
            </div>

            {/* 2D Flat Map */}
            <div className="flex flex-col items-center justify-center p-4 bg-[#0B1726]">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                Flat Map ({projectionType})
              </p>
              <svg
                viewBox={`0 0 ${mapView.w} ${mapView.h}`}
                className="w-full max-h-[320px] rounded-2xl"
                role="img"
                aria-label="2D world map showing curved flight route"
              >
                <path d={mapView.spherePath} fill="#3678B5" />
                <path d={mapView.landPath} fill="#65C995" />
                {showRhumbLine && mapView.rhumbGeoPath && (
                  <path
                    d={mapView.rhumbGeoPath}
                    fill="none"
                    stroke="#FFD166"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                )}
                {mapView.gcGeoPath && (
                  <path
                    d={mapView.gcGeoPath}
                    fill="none"
                    stroke="#FF9566"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                )}
                {mapView.pFrom && (
                  <circle cx={mapView.pFrom[0]} cy={mapView.pFrom[1]} r={5.5} fill="#65C995" stroke="#FFF" strokeWidth={2} />
                )}
                {mapView.pTo && (
                  <circle cx={mapView.pTo[0]} cy={mapView.pTo[1]} r={5.5} fill="#FF9566" stroke="#FFF" strokeWidth={2} />
                )}
                {mapView.pPlane && (
                  <circle
                    cx={mapView.pPlane[0]}
                    cy={mapView.pPlane[1]}
                    r={6.5}
                    fill="#FFD166"
                    stroke="#202B3C"
                    strokeWidth={2}
                  />
                )}
              </svg>
            </div>
          </div>
        }
        primaryControls={
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="flight-from-city" className="text-xs font-bold text-muted">
                From
                <select
                  id="flight-from-city"
                  name="fromCity"
                  aria-label="Starting city"
                  value={CITIES.find((c) => c.name === fromPoint.label)?.id ?? ""}
                  onChange={(e) => {
                    const c = CITY_BY_ID[e.target.value];
                    if (c) setFromPoint({ label: c.name, lat: c.lat, lon: c.lon });
                  }}
                  className="ml-2 rounded-full border border-border bg-background px-3.5 py-2 text-sm font-bold text-foreground"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <Button
                type="button"
                variant="secondary"
                size="icon"
                aria-label="Swap cities"
                onClick={() => {
                  const prev = fromPoint;
                  setFromPoint(toPoint);
                  setToPoint(prev);
                }}
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <label htmlFor="flight-to-city" className="text-xs font-bold text-muted">
                To
                <select
                  id="flight-to-city"
                  name="toCity"
                  aria-label="Destination city"
                  value={CITIES.find((c) => c.name === toPoint.label)?.id ?? ""}
                  onChange={(e) => {
                    const c = CITY_BY_ID[e.target.value];
                    if (c) setToPoint({ label: c.name, lat: c.lat, lon: c.lon });
                  }}
                  className="ml-2 rounded-full border border-border bg-background px-3.5 py-2 text-sm font-bold text-foreground"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <Button
                type="button"
                variant="default"
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    setProgress(0);
                    setIsPlaying(true);
                    setHasFlown(true);
                  }
                }}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Plane className="h-4 w-4" aria-hidden="true" />
                    <span>Fly!</span>
                  </>
                )}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_ROUTES.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => selectPreset(r.from, r.to)}
                  className="rounded-full bg-background px-3.5 py-1.5 text-xs font-bold hover:bg-secondary-bg cursor-pointer"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs font-semibold items-center">
            <label htmlFor="flight-map-style" className="flex items-center gap-2">
              <span>Map style</span>
              <select
                id="flight-map-style"
                name="mapStyle"
                value={projectionType}
                onChange={(e) =>
                  setProjectionType(e.target.value as MapProjectionType)
                }
                className="rounded-full border border-border bg-background px-3 py-1.5"
              >
                <option value="mercator">Mercator</option>
                <option value="equirectangular">Equirectangular</option>
                <option value="azimuthal">North-Pole Flat Disk</option>
                <option value="orthographic">Globe Face</option>
              </select>
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show compass line</span>
              <Switch checked={showRhumbLine} onCheckedChange={setShowRhumbLine} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Compare flat-disk distance</span>
              <Switch
                checked={compareFlatDisk}
                onCheckedChange={setCompareFlatDisk}
              />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
