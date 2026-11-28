"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { geoCircle, geoEquirectangular, geoPath } from "d3-geo";
import { Moon, Pause, Play, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
import { EarthGlobe3D } from "@/components/graphics/earth-globe-3d";
import { CITY_BY_ID } from "@/data/cities";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { getLandGeoJson } from "@/lib/geography/world-data";
import {
  calculateCitySolarIllumination,
  calculateSolarDeclinationDeg,
  getSunDirectionECEF,
} from "@/lib/science/astronomy";
import { formatDurationHours, formatHoursToClock } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const DAY_NIGHT_MATH: ExperimentMathSection = {
  summary:
    "Sunlight lights up the side of Earth facing the Sun (where surface normal n · s > 0). As Earth spins 15° per hour, daytime sweeps smoothly around the globe.",
  formulas: [
    {
      label: "Day–Night Terminator",
      latex: "\\mathbf{n} \\cdot \\mathbf{s} = 0",
      description: "The circular line separating daytime and nighttime.",
    },
    {
      label: "Daylight Hours",
      latex: "T_{\\text{day}} = \\frac{24}{\\pi}\\arccos(-\\tan\\phi\\tan\\delta)",
      description:
        "Depends on city latitude φ and seasonal Sun tilt δ (±23.4°).",
    },
  ],
  variables: [
    { symbol: "n", meaning: "Outward surface normal", unit: "unit vector" },
    { symbol: "s", meaning: "Direction toward the Sun", unit: "unit vector" },
    { symbol: "δ", meaning: "Seasonal solar tilt", unit: "degrees" },
  ],
  assumptions: [
    "Civil time uses JavaScript Intl and real IANA time zones; solar elevation uses idealized spherical geometry.",
    "Atmospheric bending of sunlight slightly extends real daylight by a few minutes compared with pure geometry.",
  ],
  workedExample:
    "On June 21 (δ ≈ +23.4°), Oslo at 59.9° N enjoys nearly 19 hours of daylight while Cape Town at 33.9° S has ~9h 54m.",
};

const CITY_CARDS = ["new-york", "london", "agadir", "tokyo", "sydney", "oslo"];

function formatCivilClock(timeZone: string, utcHours: number, dayOfYear: number): string {
  try {
    const base = Date.UTC(2026, 0, 1, 0, 0, 0);
    const ms = base + (dayOfYear - 1) * 86_400_000 + Math.round(utcHours * 3600) * 1000;
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(ms));
  } catch {
    return "—";
  }
}

export function DayAndNightLab() {
  const experiment = EXPERIMENT_BY_SLUG["day-and-night"];
  const reducedMotion = useReducedMotion();

  const [utcHours, setUtcHours] = useState(14.0);
  const [dayOfYear, setDayOfYear] = useState(172); // June solstice
  const [isPlaying, setIsPlaying] = useState(false);
  const [show2DMap, setShow2DMap] = useState(false);
  const [showAxis, setShowAxis] = useState(true);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setUtcHours((prev) => (prev + dt * 1.8) % 24);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setUtcHours(14.0);
    setDayOfYear(172);
    setShow2DMap(false);
    setShowAxis(true);
  }, []);

  const sunEcef = getSunDirectionECEF(utcHours, dayOfYear);
  const sunThreeDir: [number, number, number] = [sunEcef.x, sunEcef.z, -sunEcef.y];
  const decDeg = calculateSolarDeclinationDeg(dayOfYear);
  const subsolarLon = (((12 - utcHours) * 15 + 180) % 360 + 360) % 360 - 180;

  const cityStatuses = CITY_CARDS.map((id) => {
    const city = CITY_BY_ID[id];
    const info = calculateCitySolarIllumination(
      city.lat,
      city.lon,
      utcHours,
      dayOfYear
    );
    return {
      city,
      info,
      civilClock: formatCivilClock(city.timeZone, utcHours, dayOfYear),
    };
  });

  const tokyoDay = cityStatuses.find((c) => c.city.id === "tokyo")?.info.isDaylight;
  const discovered = Boolean(tokyoDay);

  const globePins = useMemo(
    () =>
      cityStatuses.map(({ city, info }) => ({
        id: city.id,
        label: city.name,
        lat: city.lat,
        lon: city.lon,
        color: info.isDaylight ? "#FFD166" : "#94A3B8",
      })),
    [cityStatuses]
  );

  // Optional 2D map data
  const mapData = useMemo(() => {
    const w = 640;
    const h = 300;
    const proj = geoEquirectangular()
      .scale(w / (2 * Math.PI))
      .translate([w / 2, h / 2]);
    const path = geoPath(proj);
    const land = getLandGeoJson();
    const antipodeLon = subsolarLon > 0 ? subsolarLon - 180 : subsolarLon + 180;
    const nightCircle = geoCircle().center([antipodeLon, -decDeg]).radius(90)();
    return {
      w,
      h,
      landPath: path(land) ?? "",
      nightPath: path(nightCircle) ?? "",
      pins: cityStatuses.map(({ city, info }) => {
        const pt = proj([city.lon, city.lat]) ?? [0, 0];
        return { city, x: pt[0], y: pt[1], isDay: info.isDaylight };
      }),
    };
  }, [subsolarLon, decDeg, cityStatuses]);

  return (
    <ExperimentShell
      experiment={experiment}
      math={DAY_NIGHT_MATH}
      liveMathResult={
        <p>
          At {formatHoursToClock(utcHours)} UTC (Sun tilt {decDeg.toFixed(1)}°),{" "}
          {cityStatuses.filter((c) => c.info.isDaylight).length} of 6 featured
          cities are in daylight.
        </p>
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage={
          tokyoDay
            ? "Good morning, Tokyo! Notice it's nighttime on the opposite side of Earth!"
            : "Challenge: Spin the time slider until it's sunny daytime in Tokyo!"
        }
        discovered={discovered}
        discoveryTitle={experiment.discoveryTitle}
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        darkCanvas
        topOverlay={
          <span className="font-display rounded-full bg-[#FF9566] px-4 py-1 text-sm sm:text-base font-extrabold text-white shadow-sm">
            {formatHoursToClock(utcHours)} UTC
          </span>
        }
        visualization={
          <div className="grid h-full w-full grid-cols-1 lg:grid-cols-12 bg-space">
            {/* Left: Interactive Sunlit Globe or 2D Map */}
            <div className="lg:col-span-7 h-[300px] sm:h-[400px] lg:h-[460px]">
              {show2DMap ? (
                <div className="flex h-full w-full items-center justify-center p-4">
                  <svg
                    viewBox={`0 0 ${mapData.w} ${mapData.h}`}
                    className="w-full max-h-[340px] rounded-2xl"
                    role="img"
                    aria-label="2D world daylight map"
                  >
                    <rect width={mapData.w} height={mapData.h} fill="#56B5E9" />
                    <path d={mapData.landPath} fill="#65C995" />
                    <path
                      d={mapData.nightPath}
                      fill="#0F1C2E"
                      fillOpacity={0.65}
                      stroke="#FF9566"
                      strokeWidth={2}
                    />
                    {mapData.pins.map((p) => (
                      <g key={p.city.id} transform={`translate(${p.x}, ${p.y})`}>
                        <circle
                          r={5}
                          fill={p.isDay ? "#FFD166" : "#CBD5E1"}
                          stroke="#0F1C2E"
                          strokeWidth={1.5}
                        />
                        <text x={8} y={4} fill="#FFF" fontSize="10" fontWeight="700">
                          {p.city.name}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              ) : (
                <EarthGlobe3D
                  sunDirection={sunThreeDir}
                  ambientIntensity={0.22}
                  showAxis={showAxis}
                  showGraticule={false}
                  pins={globePins}
                  cameraPosition={[0.45, 0.9, 5.0]}
                />
              )}
            </div>

            {/* Right: Playful City Sun/Moon Cards */}
            <div className="lg:col-span-5 flex flex-col justify-center gap-2 px-4 pb-4 pt-14 sm:px-5 sm:pb-5 sm:pt-14 bg-[#132338]">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70 mb-0.5">
                Right now around Earth
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {cityStatuses.map(({ city, info, civilClock }) => (
                  <div
                    key={city.id}
                    className={`flex items-center justify-between rounded-2xl px-3.5 py-2 transition-colors ${
                      info.isDaylight
                        ? "bg-white/14 text-white"
                        : "bg-white/5 text-white/75"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {info.isDaylight ? (
                        <Sun className="h-5 w-5 shrink-0 text-[#FFD166]" aria-hidden="true" />
                      ) : (
                        <Moon className="h-5 w-5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{city.name}</p>
                        <p className="text-[11px] text-white/65">
                          {info.isDaylight ? "Daytime" : "Nighttime"} ·{" "}
                          {formatDurationHours(info.daylightDurationHours)} day
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-sm font-bold shrink-0 pl-2">
                      {civilClock}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        }
        primaryControls={
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-bold">
              <span id="utc-time-label">Spin Earth Through the Day</span>
              <span className="text-primary">{formatHoursToClock(utcHours)} UTC</span>
            </div>
            <Slider
              aria-labelledby="utc-time-label"
              label="Time of day"
              accentColor={experiment.accentColor}
              min={0}
              max={24}
              step={0.1}
              value={[utcHours]}
              onValueChange={([v]) => {
                setIsPlaying(false);
                setUtcHours(v);
              }}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause spin</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Spin Earth</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setIsPlaying(false);
                  setUtcHours(3.0); // Noon in Tokyo!
                }}
              >
                Jump to Tokyo Noon
              </Button>
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs font-semibold items-center">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Season (Day {dayOfYear})</span>
                <span>Tilt {decDeg.toFixed(1)}°</span>
              </div>
              <Slider
                label="Day of year"
                min={1}
                max={365}
                step={1}
                value={[dayOfYear]}
                onValueChange={([v]) => setDayOfYear(v)}
              />
            </div>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show 2D world map</span>
              <Switch checked={show2DMap} onCheckedChange={setShow2DMap} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show spin axis</span>
              <Switch checked={showAxis} onCheckedChange={setShowAxis} />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
