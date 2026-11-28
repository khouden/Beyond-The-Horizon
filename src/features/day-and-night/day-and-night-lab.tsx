"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { geoCircle, geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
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
  calculateCitySolarIllumination,
  calculateSolarDeclinationDeg,
  getSunDirectionECEF,
} from "@/lib/science/astronomy";
import {
  formatCoordinates,
  formatDurationHours,
  formatHoursToClock,
} from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const DAY_NIGHT_MATH: ExperimentMathSection = {
  summary:
    "Solar illumination at any point on Earth depends on the geometric dot product between the location's outward unit surface normal n and the unit direction toward the Sun s.",
  formulas: [
    {
      label: "Day–Night Terminator Condition",
      latex: "\\mathbf{n} \\cdot \\mathbf{s} = 0",
      description:
        "Points with n · s > 0 receive direct sunlight; points with n · s < 0 lie in Earth's shadow.",
    },
    {
      label: "Solar Elevation Angle",
      latex: "\\sin(\\alpha_s) = \\mathbf{n} \\cdot \\mathbf{s} = \\sin\\phi\\sin\\delta + \\cos\\phi\\cos\\delta\\cos H",
      description:
        "Relates observer latitude φ, seasonal solar declination δ, and solar hour angle H.",
    },
    {
      label: "Idealized Daylight Duration",
      latex: "T_{\\text{day}} = \\frac{24}{\\pi}\\arccos(-\\tan\\phi\\tan\\delta)",
      description:
        "Clamped to 24 hours (polar day) or 0 hours (polar night) inside the Arctic and Antarctic circles.",
    },
  ],
  variables: [
    { symbol: "n", meaning: "Outward unit surface normal vector", unit: "dimensionless" },
    { symbol: "s", meaning: "Unit vector pointing toward the Sun", unit: "dimensionless" },
    { symbol: "δ", meaning: "Solar declination (±23.44°)", unit: "degrees" },
    { symbol: "H", meaning: "Solar hour angle from local noon", unit: "degrees" },
  ],
  assumptions: [
    "Uses a spherical Earth with idealized mean solar time (ignoring the ±16 min equation of time) and circular-orbit declination.",
    "Geometric sunrise/sunset neglects atmospheric refraction (~0.83° combined refraction + solar disk radius), which adds a few minutes of daylight.",
    "Civil time zones are calculated using JavaScript Intl and IANA identifiers, reflecting legal/political boundaries rather than pure longitude.",
  ],
  workedExample:
    "On the June solstice (δ ≈ +23.44°), at Oslo (φ = 59.9° N), -tan(59.9°)tan(23.44°) ≈ -0.748, yielding ~18h 49m of daylight, whereas Sydney (33.9° S) receives ~9h 54m.",
};

const SEASON_PRESETS = [
  { label: "Mar Equinox", day: 80 },
  { label: "Jun Solstice", day: 172 },
  { label: "Sep Equinox", day: 266 },
  { label: "Dec Solstice", day: 355 },
];

const FEATURED_CITY_IDS = [
  "agadir",
  "london",
  "new-york",
  "tokyo",
  "sydney",
  "cape-town",
  "singapore",
  "oslo",
  "buenos-aires",
];

function formatCivilTimeForUtc(
  timeZone: string,
  utcHours: number,
  dayOfYear: number
): string {
  try {
    const base = Date.UTC(2026, 0, 1, 0, 0, 0);
    const ms =
      base +
      (dayOfYear - 1) * 86_400_000 +
      Math.round(utcHours * 3600) * 1000;
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZoneName: "short",
    }).format(new Date(ms));
  } catch {
    return "Unavailable";
  }
}

export function DayAndNightLab() {
  const experiment = EXPERIMENT_BY_SLUG["day-and-night"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [utcHours, setUtcHours] = useState(12.0);
  const [dayOfYear, setDayOfYear] = useState(172); // June solstice default
  const [speedHoursPerSec, setSpeedHoursPerSec] = useState(1.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedCityId, setSelectedCityId] = useState("agadir");
  const [showAxis, setShowAxis] = useState(true);
  const [showTerminator, setShowTerminator] = useState(true);
  const [showSunlightRays, setShowSunlightRays] = useState(true);
  const [showCivilTime, setShowCivilTime] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setUtcHours((prev) => (prev + dt * speedHoursPerSec) % 24);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion, speedHoursPerSec]);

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
      setUtcHours(12);
      setDayOfYear(80);
    } else if (idx === 1) {
      setUtcHours(18);
      setDayOfYear(80);
    } else if (idx === 2) {
      setUtcHours(12);
      setDayOfYear(80);
    } else {
      setUtcHours(12);
      setDayOfYear(172);
    }
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setMode("explore");
    setActiveStepIndex(0);
    setUtcHours(12.0);
    setDayOfYear(172);
    setSpeedHoursPerSec(1.5);
    setSelectedCityId("agadir");
    setShowAxis(true);
    setShowTerminator(true);
    setShowSunlightRays(true);
    setShowCivilTime(true);
    setShowAnnotations(true);
  }, []);

  const sunEcef = getSunDirectionECEF(utcHours, dayOfYear);
  // Map ECEF (x=0lon, y=90E, z=North) -> Three.js (x=0lon, y=North, z=-90E)
  const sunThreeDir: [number, number, number] = [sunEcef.x, sunEcef.z, -sunEcef.y];

  const decDeg = calculateSolarDeclinationDeg(dayOfYear);
  const subsolarLon = (((12 - utcHours) * 15 + 180) % 360 + 360) % 360 - 180;

  const selectedCity = CITY_BY_ID[selectedCityId] ?? CITIES[0];
  const selectedIllum = calculateCitySolarIllumination(
    selectedCity.lat,
    selectedCity.lon,
    utcHours,
    dayOfYear
  );

  const featuredCities = FEATURED_CITY_IDS.map((id) => CITY_BY_ID[id]).filter(
    Boolean
  );

  // 2D Equirectangular world map + exact spherical night hemisphere polygon
  const mapData = useMemo(() => {
    const w = 680;
    const h = 300;
    const proj = geoEquirectangular()
      .scale(w / (2 * Math.PI))
      .translate([w / 2, h / 2]);
    const path = geoPath(proj);
    const land = getLandGeoJson();
    const antipodeLon = subsolarLon > 0 ? subsolarLon - 180 : subsolarLon + 180;
    const nightCircle = geoCircle()
      .center([antipodeLon, -decDeg])
      .radius(90)();

    return {
      w,
      h,
      landPath: path(land) ?? "",
      graticulePath: path(geoGraticule10()) ?? "",
      nightPath: path(nightCircle) ?? "",
      subsolarPt: proj([subsolarLon, decDeg]),
      cityPins: featuredCities.map((c) => {
        const pt = proj([c.lon, c.lat]) ?? [0, 0];
        const info = calculateCitySolarIllumination(
          c.lat,
          c.lon,
          utcHours,
          dayOfYear
        );
        return { city: c, x: pt[0], y: pt[1], info };
      }),
    };
  }, [subsolarLon, decDeg, featuredCities, utcHours, dayOfYear]);

  const globePins = useMemo(
    () =>
      featuredCities.map((c) => {
        const info = calculateCitySolarIllumination(
          c.lat,
          c.lon,
          utcHours,
          dayOfYear
        );
        return {
          id: c.id,
          label: `${c.name}${c.id === selectedCityId ? " ★" : ""}`,
          lat: c.lat,
          lon: c.lon,
          color: info.isDaylight ? "#E9B949" : "#94A3B8",
        };
      }),
    [featuredCities, utcHours, dayOfYear, selectedCityId]
  );

  const measurements = [
    {
      label: "Simulation UTC",
      value: `${formatHoursToClock(utcHours)} UTC`,
      accent: "primary" as const,
      note: `Day ${dayOfYear} · δ = ${decDeg.toFixed(1)}°`,
    },
    {
      label: `${selectedCity.name} Solar Time`,
      value: formatHoursToClock(selectedIllum.localSolarTimeHours),
      note: formatCoordinates(selectedCity.lat, selectedCity.lon, 1),
    },
    {
      label: `${selectedCity.name} Civil Time`,
      value: showCivilTime
        ? formatCivilTimeForUtc(selectedCity.timeZone, utcHours, dayOfYear)
        : "Hidden",
      note: selectedCity.timeZone,
    },
    {
      label: "Solar Elevation",
      value: `${selectedIllum.solarElevationDeg.toFixed(1)}°`,
      accent: "sunlight" as const,
    },
    {
      label: "Illumination Status",
      value: selectedIllum.isDaylight
        ? "DAYLIGHT"
        : selectedIllum.isTwilight
        ? "TWILIGHT"
        : "NIGHT",
      accent: "highlight" as const,
    },
    {
      label: "Daylight Duration",
      value: formatDurationHours(selectedIllum.daylightDurationHours),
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
      math={DAY_NIGHT_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          In {selectedCity.name}, n · s = {selectedIllum.dotProduct.toFixed(3)}{" "}
          (solar elevation{" "}
          <strong>{selectedIllum.solarElevationDeg.toFixed(1)}°</strong>,{" "}
          {selectedIllum.isDaylight ? "sunlit" : "in Earth's shadow"}).
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Scrub UTC time or season to watch sunlight sweep across the 3D globe and 2D world map, and click any city to inspect its solar vs. civil time."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={applyGuidedStep}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          setUtcHours(0);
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
              <span className="h-2.5 w-2.5 rounded-full bg-sunlight" /> Sunlit city / Subsolar point
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-space border border-border" /> Night hemisphere
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-highlight" /> Terminator (n · s = 0)
            </span>
          </div>
        }
        visualization={
          <div className="flex h-full w-full flex-col divide-y divide-white/10">
            <div className="relative h-[285px] w-full">
              <EarthGlobe3D
                sunDirection={sunThreeDir}
                ambientIntensity={0.14}
                showAxis={showAxis}
                showEquator
                showGraticule
                pins={showAnnotations ? globePins : []}
                cameraPosition={[0.5, 1.1, 3.5]}
              />
              {showSunlightRays && showAnnotations && (
                <div className="pointer-events-none absolute top-3 right-3 rounded bg-[#09131F]/80 px-2.5 py-1 font-mono text-[10px] text-sunlight border border-sunlight/30">
                  Subsolar: {decDeg.toFixed(1)}° {decDeg >= 0 ? "N" : "S"},{" "}
                  {Math.abs(subsolarLon).toFixed(0)}° {subsolarLon >= 0 ? "E" : "W"}
                </div>
              )}
            </div>

            {/* Synchronized 2D Map */}
            <div className="bg-[#0B1726] p-3">
              <svg
                viewBox={`0 0 ${mapData.w} ${mapData.h}`}
                className="w-full max-h-[215px] rounded border border-white/10"
                role="img"
                aria-label="2D world map showing sunlit and dark hemispheres separated by the solar terminator"
              >
                <rect x={0} y={0} width={mapData.w} height={mapData.h} fill="#2866AD" />
                <path
                  d={mapData.graticulePath}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth={0.6}
                />
                <path
                  d={mapData.landPath}
                  fill="#74A68C"
                  stroke="#55856B"
                  strokeWidth={0.6}
                />
                {showTerminator && (
                  <path
                    d={mapData.nightPath}
                    fill="#09131F"
                    fillOpacity={0.62}
                    stroke="#D97745"
                    strokeWidth={1.4}
                    strokeDasharray="4 3"
                  />
                )}
                {mapData.subsolarPt && showSunlightRays && (
                  <g transform={`translate(${mapData.subsolarPt[0]}, ${mapData.subsolarPt[1]})`}>
                    <circle r={6} fill="#E9B949" stroke="#FFFFFF" strokeWidth={1.5} />
                    {showAnnotations && (
                      <text y={-10} textAnchor="middle" fill="#E9B949" fontSize="9.5" fontFamily="var(--font-mono)">
                        Sun Overhead
                      </text>
                    )}
                  </g>
                )}

                {mapData.cityPins.map(({ city, x, y, info }) => {
                  const active = city.id === selectedCityId;
                  return (
                    <g
                      key={city.id}
                      transform={`translate(${x}, ${y})`}
                      onClick={() => setSelectedCityId(city.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        r={active ? 5.5 : 4}
                        fill={info.isDaylight ? "#E9B949" : "#94A3B8"}
                        stroke={active ? "#FFFFFF" : "#09131F"}
                        strokeWidth={active ? 1.8 : 1}
                      />
                      {showAnnotations && (
                        <text
                          x={7}
                          y={3}
                          fill="#FFFFFF"
                          fontSize={active ? "10" : "8.5"}
                          fontWeight={active ? "700" : "400"}
                          fontFamily="var(--font-mono)"
                        >
                          {city.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="utc-slider">UTC Time</label>
                <span className="font-mono text-muted">
                  {formatHoursToClock(utcHours)} UTC
                </span>
              </div>
              <Slider
                id="utc-slider"
                label="Simulation UTC time"
                min={0}
                max={24}
                step={0.1}
                value={[utcHours]}
                onValueChange={([v]) => {
                  setIsPlaying(false);
                  setUtcHours(v);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="day-of-year-slider">Day of Year</label>
                <span className="font-mono text-muted">Day {dayOfYear}</span>
              </div>
              <Slider
                id="day-of-year-slider"
                label="Day of year"
                min={1}
                max={365}
                step={1}
                value={[dayOfYear]}
                onValueChange={([v]) => setDayOfYear(v)}
              />
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {SEASON_PRESETS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setDayOfYear(s.day)}
                    className={`rounded border px-2 py-1.5 text-xs cursor-pointer ${
                      Math.abs(dayOfYear - s.day) <= 3
                        ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                        : "border-border bg-background text-foreground"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-border pt-3">
              <label
                htmlFor="city-select"
                className="text-xs font-medium text-foreground block"
              >
                Inspect City
              </label>
              <select
                id="city-select"
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-foreground"
              >
                {featuredCities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}, {c.country}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-border pt-3 text-xs">
              <div className="flex justify-between items-center">
                <label htmlFor="rot-speed-slider">Rotation Speed</label>
                <span className="font-mono text-muted">
                  {speedHoursPerSec} hr/s
                </span>
              </div>
              <Slider
                id="rot-speed-slider"
                label="Rotation playback speed"
                min={0.5}
                max={4}
                step={0.5}
                value={[speedHoursPerSec]}
                onValueChange={([v]) => setSpeedHoursPerSec(v)}
              />

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show rotation axis</span>
                <Switch checked={showAxis} onCheckedChange={setShowAxis} />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show day–night terminator</span>
                <Switch
                  checked={showTerminator}
                  onCheckedChange={setShowTerminator}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show subsolar marker</span>
                <Switch
                  checked={showSunlightRays}
                  onCheckedChange={setShowSunlightRays}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="flex items-center gap-1">
                  Show civil time
                  <ScienceTooltip
                    term="Solar vs. Civil time"
                    explanation="Local solar time follows pure longitude (15°/hr); civil time zones follow legal political borders."
                  />
                </span>
                <Switch
                  checked={showCivilTime}
                  onCheckedChange={setShowCivilTime}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
