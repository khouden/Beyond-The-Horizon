"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import { AngleMarker } from "@/components/graphics/angle-marker";
import { ObserverFigure } from "@/components/graphics/observer";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { CONSTELLATIONS, STARS } from "@/data/stars";
import { DEG_TO_RAD } from "@/lib/science/constants";
import {
  calculateCelestialPoleAltitudes,
  calculateStellarAltAz,
} from "@/lib/science/astronomy";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const STARS_LATITUDE_MATH: ExperimentMathSection = {
  summary:
    "Because observers at different latitudes stand on tangent planes tilted at different angles to Earth's rotational axis, the elevation of the celestial poles equals the observer's latitude.",
  formulas: [
    {
      label: "Celestial Pole Altitude",
      latex: "h_{\\text{NCP}} = \\varphi \\; (\\text{North}), \\qquad h_{\\text{SCP}} = |\\varphi| \\; (\\text{South})",
      description:
        "In an idealized spherical model, moving 1° north raises the north celestial pole by 1° above the northern horizon.",
    },
    {
      label: "Stellar Altitude from Equatorial Coordinates",
      latex: "\\sin(h) = \\sin(\\varphi)\\sin(\\delta) + \\cos(\\varphi)\\cos(\\delta)\\cos(H)",
      description:
        "Computes any star's altitude h from observer latitude φ, star declination δ, and hour angle H.",
    },
  ],
  variables: [
    { symbol: "φ", meaning: "Observer geographic latitude", unit: "degrees (−90°..+90°)" },
    { symbol: "δ", meaning: "Star J2000 declination", unit: "degrees" },
    { symbol: "H", meaning: "Local hour angle (LST − RA)", unit: "degrees" },
    { symbol: "h", meaning: "Altitude above local horizon", unit: "degrees" },
  ],
  assumptions: [
    "Polaris lies at declination +89.26° (~0.74° from the exact north celestial pole), so its altitude varies slightly around φ over 24 hours.",
    "Atmospheric refraction near the horizon (~0.5°) and local terrain obstructions are omitted.",
  ],
  workedExample:
    "At latitude φ = +45° N, the north celestial pole sits at 45.0° altitude, while Polaris (+89.26°) circles between 44.26° and 45.74°. Crux (−60° dec) reaches a maximum altitude of 90° − 45° − 60° = −15°, remaining invisible.",
};

const LATITUDE_PRESETS = [
  { label: "North Pole", lat: 90 },
  { label: "London", lat: 51.5 },
  { label: "Agadir", lat: 30.4 },
  { label: "Equator", lat: 0 },
  { label: "Cape Town", lat: -33.9 },
  { label: "Sydney", lat: -33.9 },
  { label: "South Pole", lat: -90 },
];

export function StarsAndLatitudeLab() {
  const experiment = EXPERIMENT_BY_SLUG["stars-and-latitude"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [latitudeDeg, setLatitudeDeg] = useState(30.4);
  const [siderealHours, setSiderealHours] = useState(21.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCelestialPoles, setShowCelestialPoles] = useState(true);
  const [showHorizon, setShowHorizon] = useState(true);
  const [showStarTrails, setShowStarTrails] = useState(true);
  const [showAltitudes, setShowAltitudes] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSiderealHours((prev) => (prev + dt * 1.4) % 24);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const handleModeChange = (nextMode: LearningMode) => {
    setMode(nextMode);
    if (nextMode === "guided") {
      setIsPlaying(false);
      applyGuidedStep(0);
    }
  };

  const applyGuidedStep = (idx: number) => {
    setActiveStepIndex(idx);
    if (idx === 0) setLatitudeDeg(90);
    if (idx === 1) setLatitudeDeg(51.5);
    if (idx === 2) setLatitudeDeg(0);
    if (idx === 3) setLatitudeDeg(-33.9);
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setMode("explore");
    setActiveStepIndex(0);
    setLatitudeDeg(30.4);
    setSiderealHours(21.0);
    setShowCelestialPoles(true);
    setShowHorizon(true);
    setShowStarTrails(true);
    setShowAltitudes(true);
    setShowAnnotations(true);
  }, []);

  const poleInfo = calculateCelestialPoleAltitudes(latitudeDeg);
  const polarisAltAz = calculateStellarAltAz(
    latitudeDeg,
    89.2641,
    (siderealHours - 2.5303) * 15
  );
  const acruxAltAz = calculateStellarAltAz(
    latitudeDeg,
    -63.0991,
    (siderealHours - 12.4433) * 15
  );

  // Compute sky dome positions for all stars
  const skyRadius = 148;
  const skyCx = 185;
  const skyCy = 185;

  const projectAltAz = useCallback(
    (altDeg: number, azDeg: number) => {
      // Polar equidistant projection: Zenith at center, Horizon (alt=0) at r=skyRadius
      const r = ((90 - altDeg) / 90) * skyRadius;
      // Standard sky-chart orientation looking up: North = top (0 deg), East = left (90 deg), South = bottom (180), West = right (270)
      const azRad = azDeg * DEG_TO_RAD;
      return {
        x: skyCx - r * Math.sin(azRad),
        y: skyCy - r * Math.cos(azRad),
      };
    },
    []
  );

  const starPositions = useMemo(() => {
    const map: Record<
      string,
      { x: number; y: number; alt: number; az: number; visible: boolean }
    > = {};
    for (const star of STARS) {
      const hourAngleDeg = (siderealHours - star.raHours) * 15;
      const res = calculateStellarAltAz(latitudeDeg, star.decDeg, hourAngleDeg);
      const pt = projectAltAz(res.altitudeDeg, res.azimuthDeg);
      map[star.id] = {
        x: pt.x,
        y: pt.y,
        alt: res.altitudeDeg,
        az: res.azimuthDeg,
        visible: res.isVisible,
      };
    }
    return map;
  }, [latitudeDeg, siderealHours, projectAltAz]);

  // Diurnal star trails (sample 24 hour-angles for bright reference stars)
  const trailPaths = useMemo(() => {
    if (!showStarTrails) return [];
    const trailStars = STARS.filter((s) =>
      ["dubhe", "caph", "vega", "betelgeuse", "acrux", "sirius"].includes(s.id)
    );
    return trailStars.map((star) => {
      const segments: string[] = [];
      let penDown = false;
      for (let i = 0; i <= 48; i++) {
        const ha = (i / 48) * 360;
        const res = calculateStellarAltAz(latitudeDeg, star.decDeg, ha);
        if (res.isVisible) {
          const pt = projectAltAz(res.altitudeDeg, res.azimuthDeg);
          segments.push(`${penDown ? "L" : "M"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
          penDown = true;
        } else {
          penDown = false;
        }
      }
      return { id: star.id, d: segments.join(" ") };
    });
  }, [showStarTrails, latitudeDeg, projectAltAz]);

  // Left view: Earth Cross-section (North up, Equator horizontal)
  const earthCx = 175;
  const earthCy = 185;
  const earthR = 92;
  const latRad = latitudeDeg * DEG_TO_RAD;
  // Observer on right hemisphere so North Pole is up (+90° -> top)
  const obsX = earthCx + earthR * Math.cos(latRad);
  const obsY = earthCy - earthR * Math.sin(latRad);
  // Tangent horizon direction perpendicular to normal (cos, -sin) -> tangent = (-sin, -cos)
  const tx = -Math.sin(latRad);
  const ty = -Math.cos(latRad);

  const visibleCount = Object.values(starPositions).filter((s) => s.visible).length;

  const measurements = [
    {
      label: "Observer Latitude φ",
      value: `${Math.abs(latitudeDeg).toFixed(1)}° ${latitudeDeg >= 0 ? "N" : "S"}`,
      accent: "primary" as const,
    },
    {
      label: "North Celestial Pole Alt.",
      value: `${poleInfo.northPoleAltitudeDeg.toFixed(1)}°`,
      accent: "highlight" as const,
      note: poleInfo.northPoleAltitudeDeg < 0 ? "Below horizon" : "Above N horizon",
    },
    {
      label: "South Celestial Pole Alt.",
      value: `${poleInfo.southPoleAltitudeDeg.toFixed(1)}°`,
      note: poleInfo.southPoleAltitudeDeg < 0 ? "Below horizon" : "Above S horizon",
    },
    {
      label: "Polaris Altitude",
      value: polarisAltAz.isVisible
        ? `${polarisAltAz.altitudeDeg.toFixed(2)}°`
        : "Below horizon",
      note: "Dec +89.26° (0.74° from pole)",
    },
    {
      label: "Crux (Acrux) Altitude",
      value: acruxAltAz.isVisible
        ? `${acruxAltAz.altitudeDeg.toFixed(1)}°`
        : "Below horizon",
    },
    {
      label: "Reference Stars Visible",
      value: `${visibleCount} / ${STARS.length}`,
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
      math={STARS_LATITUDE_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          At φ = {latitudeDeg.toFixed(1)}°, the{" "}
          {latitudeDeg >= 0 ? "north" : "south"} celestial pole stands at{" "}
          <strong>{Math.abs(latitudeDeg).toFixed(1)}°</strong> altitude.
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Move the observer between the North Pole, Equator, and South Pole and observe how the local horizon tilts relative to the celestial poles."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={applyGuidedStep}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          setSiderealHours(0);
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
              <span className="h-2.5 w-2.5 rounded-full bg-sunlight" /> Polaris / Celestial poles
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-highlight" /> Local horizon plane
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-[#6ea8e5]" /> Constellation lines & star trails
            </span>
          </div>
        }
        visualization={
          <div className="grid h-full w-full grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 bg-space p-2">
            {/* Left: Earth Cross-Section & Tilted Horizon */}
            <div className="flex flex-col items-center justify-center p-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/70 mb-1">
                1. Earth Cross-Section & Horizon Tilt
              </p>
              <svg
                viewBox="0 0 360 360"
                className="w-full max-h-[380px]"
                role="img"
                aria-label="Earth cross-section showing observer latitude, rotational axis, local horizon plane, and celestial pole sightlines"
              >
                {/* Rotational Axis */}
                <line
                  x1={earthCx}
                  y1={20}
                  x2={earthCx}
                  y2={340}
                  stroke="#E9B949"
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                />
                {/* Equator */}
                <line
                  x1={earthCx - earthR - 25}
                  y1={earthCy}
                  x2={earthCx + earthR + 25}
                  y2={earthCy}
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth={1}
                />

                {/* Earth Circle */}
                <circle cx={earthCx} cy={earthCy} r={earthR} fill="#2866AD" />
                <circle
                  cx={earthCx}
                  cy={earthCy}
                  r={earthR - 3}
                  fill="none"
                  stroke="#74A68C"
                  strokeWidth={6}
                />

                {/* Latitude radial line */}
                <line
                  x1={earthCx}
                  y1={earthCy}
                  x2={obsX}
                  y2={obsY}
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth={1.2}
                />
                {showAltitudes && Math.abs(latitudeDeg) > 2 && (
                  <AngleMarker
                    cx={earthCx}
                    cy={earthCy}
                    radius={28}
                    startAngleDeg={0}
                    endAngleDeg={-latitudeDeg}
                    color="#E9B949"
                    label={`${Math.abs(latitudeDeg).toFixed(0)}°`}
                    labelRadiusOffset={16}
                  />
                )}

                {/* Local Tangent Horizon Line */}
                {showHorizon && (
                  <line
                    x1={obsX - tx * 115}
                    y1={obsY - ty * 115}
                    x2={obsX + tx * 115}
                    y2={obsY + ty * 115}
                    stroke="#D97745"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                  />
                )}

                {/* Sightline to North Celestial Pole (parallel to axis upward) */}
                {showCelestialPoles && (
                  <>
                    <line
                      x1={obsX}
                      y1={obsY}
                      x2={obsX}
                      y2={obsY - 125}
                      stroke="#E9B949"
                      strokeWidth={1.6}
                    />
                    <line
                      x1={obsX}
                      y1={obsY}
                      x2={obsX}
                      y2={obsY + 125}
                      stroke="#6ea8e5"
                      strokeWidth={1.3}
                      strokeDasharray="3 3"
                    />
                  </>
                )}

                {/* Observer figure oriented outward */}
                <ObserverFigure
                  x={obsX}
                  y={obsY}
                  height={20}
                  rotationDeg={90 - latitudeDeg}
                  color="#FFFFFF"
                />

                {showAnnotations && (
                  <>
                    <text x={earthCx} y={14} textAnchor="middle" fill="#E9B949" fontSize="10" fontFamily="var(--font-mono)">
                      North Celestial Pole (↑)
                    </text>
                    <text x={earthCx} y={354} textAnchor="middle" fill="#6ea8e5" fontSize="10" fontFamily="var(--font-mono)">
                      South Celestial Pole (↓)
                    </text>
                    <text x={obsX + 16} y={obsY - 10} fill="#FFFFFF" fontSize="10" fontFamily="var(--font-mono)">
                      Observer
                    </text>
                  </>
                )}
              </svg>
            </div>

            {/* Right: Local Night Sky Dome */}
            <div className="flex flex-col items-center justify-center p-2">
              <div className="flex items-center justify-between w-full max-w-[350px] mb-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/70">
                  2. Local Sky Dome (Zenith Center)
                </p>
                <span className="font-mono text-[10px] text-sunlight">
                  {latitudeDeg >= 0
                    ? "Looking up · N top"
                    : "Looking up · S bottom"}
                </span>
              </div>
              <svg
                viewBox="0 0 370 370"
                className="w-full max-h-[380px]"
                role="img"
                aria-label="Local night sky dome showing visible constellations and star rotation trails"
              >
                <defs>
                  <clipPath id="sky-dome-clip">
                    <circle cx={skyCx} cy={skyCy} r={skyRadius} />
                  </clipPath>
                </defs>

                {/* Night sky circle */}
                <circle
                  cx={skyCx}
                  cy={skyCy}
                  r={skyRadius}
                  fill="#060D17"
                  stroke="#D97745"
                  strokeWidth={2}
                />
                {/* Altitude rings (30° and 60°) */}
                <circle
                  cx={skyCx}
                  cy={skyCy}
                  r={(skyRadius * 2) / 3}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={skyCx}
                  cy={skyCy}
                  r={skyRadius / 3}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeDasharray="3 3"
                />
                <line
                  x1={skyCx}
                  y1={skyCy - skyRadius}
                  x2={skyCx}
                  y2={skyCy + skyRadius}
                  stroke="rgba(255,255,255,0.08)"
                />
                <line
                  x1={skyCx - skyRadius}
                  y1={skyCy}
                  x2={skyCx + skyRadius}
                  y2={skyCy}
                  stroke="rgba(255,255,255,0.08)"
                />

                <g clipPath="url(#sky-dome-clip)">
                  {/* Star Trails */}
                  {trailPaths.map((tr) =>
                    tr.d ? (
                      <path
                        key={tr.id}
                        d={tr.d}
                        fill="none"
                        stroke="rgba(110, 168, 229, 0.25)"
                        strokeWidth={1}
                      />
                    ) : null
                  )}

                  {/* Constellation Lines */}
                  {CONSTELLATIONS.map((c) =>
                    c.edges.map(([a, b]) => {
                      const pA = starPositions[a];
                      const pB = starPositions[b];
                      if (!pA?.visible || !pB?.visible) return null;
                      return (
                        <line
                          key={`${c.id}-${a}-${b}`}
                          x1={pA.x}
                          y1={pA.y}
                          x2={pB.x}
                          y2={pB.y}
                          stroke="#6ea8e5"
                          strokeOpacity={0.55}
                          strokeWidth={1.1}
                        />
                      );
                    })
                  )}

                  {/* Exact Celestial Poles */}
                  {showCelestialPoles &&
                    poleInfo.northPoleAltitudeDeg >= 0 && (
                      <g
                        transform={`translate(${projectAltAz(poleInfo.northPoleAltitudeDeg, 0).x}, ${projectAltAz(poleInfo.northPoleAltitudeDeg, 0).y})`}
                      >
                        <circle
                          r={6}
                          fill="none"
                          stroke="#E9B949"
                          strokeWidth={1.3}
                          strokeDasharray="2 2"
                        />
                        {showAnnotations && (
                          <text x={9} y={-5} fill="#E9B949" fontSize="9.5" fontFamily="var(--font-mono)">
                            NCP ({poleInfo.northPoleAltitudeDeg.toFixed(0)}°)
                          </text>
                        )}
                      </g>
                    )}

                  {showCelestialPoles &&
                    poleInfo.southPoleAltitudeDeg >= 0 && (
                      <g
                        transform={`translate(${projectAltAz(poleInfo.southPoleAltitudeDeg, 180).x}, ${projectAltAz(poleInfo.southPoleAltitudeDeg, 180).y})`}
                      >
                        <circle
                          r={6}
                          fill="none"
                          stroke="#74A68C"
                          strokeWidth={1.3}
                          strokeDasharray="2 2"
                        />
                        {showAnnotations && (
                          <text x={9} y={4} fill="#74A68C" fontSize="9.5" fontFamily="var(--font-mono)">
                            SCP ({poleInfo.southPoleAltitudeDeg.toFixed(0)}°)
                          </text>
                        )}
                      </g>
                    )}

                  {/* Stars */}
                  {STARS.map((star) => {
                    const pos = starPositions[star.id];
                    if (!pos?.visible) return null;
                    const r = Math.max(1.6, 3.6 - star.magnitude * 0.45);
                    const isNotable =
                      star.id === "polaris" ||
                      star.id === "acrux" ||
                      star.id === "sirius" ||
                      star.id === "betelgeuse";
                    return (
                      <g key={star.id}>
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={r}
                          fill={star.isPoleReference ? "#E9B949" : "#FFFFFF"}
                        />
                        {showAnnotations && isNotable && (
                          <text
                            x={pos.x + 6}
                            y={pos.y + 3}
                            fill={star.isPoleReference ? "#E9B949" : "#CBD5E1"}
                            fontSize="9"
                            fontFamily="var(--font-mono)"
                          >
                            {star.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>

                {/* Cardinal Horizon Labels */}
                <text x={skyCx} y={skyCy - skyRadius - 10} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  N
                </text>
                <text x={skyCx} y={skyCy + skyRadius + 18} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  S
                </text>
                <text x={skyCx - skyRadius - 14} y={skyCy + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  E
                </text>
                <text x={skyCx + skyRadius + 14} y={skyCy + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  W
                </text>
              </svg>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="lat-slider">Observer Latitude φ</label>
                <span className="font-mono text-muted">
                  {Math.abs(latitudeDeg).toFixed(1)}°{" "}
                  {latitudeDeg >= 0 ? "N" : "S"}
                </span>
              </div>
              <Slider
                id="lat-slider"
                label="Observer latitude"
                min={-90}
                max={90}
                step={0.5}
                value={[latitudeDeg]}
                onValueChange={([v]) => setLatitudeDeg(v)}
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">
                Location Presets
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {LATITUDE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setLatitudeDeg(p.lat)}
                    className={`rounded border px-2 py-1.5 text-left text-xs cursor-pointer ${
                      Math.abs(latitudeDeg - p.lat) < 0.8
                        ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                        : "border-border bg-background text-foreground"
                    }`}
                  >
                    {p.label} ({p.lat > 0 ? `+${p.lat}°` : `${p.lat}°`})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1 border-t border-border pt-3">
              <div className="flex justify-between text-xs">
                <label
                  htmlFor="lst-slider"
                  className="flex items-center gap-1"
                >
                  Local Sidereal Time
                  <ScienceTooltip
                    term="Sidereal time"
                    explanation="Advances the sky rotation across a 24-hour sidereal cycle so you can observe stars circling the celestial pole."
                  />
                </label>
                <span className="font-mono text-muted">
                  {siderealHours.toFixed(1)} h
                </span>
              </div>
              <Slider
                id="lst-slider"
                label="Local sidereal time"
                min={0}
                max={24}
                step={0.2}
                value={[siderealHours]}
                onValueChange={([v]) => {
                  setIsPlaying(false);
                  setSiderealHours(v);
                }}
              />
            </div>

            <div className="space-y-2.5 border-t border-border pt-3 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show celestial poles</span>
                <Switch
                  checked={showCelestialPoles}
                  onCheckedChange={setShowCelestialPoles}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show local horizon</span>
                <Switch
                  checked={showHorizon}
                  onCheckedChange={setShowHorizon}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show star rotation trails</span>
                <Switch
                  checked={showStarTrails}
                  onCheckedChange={setShowStarTrails}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show altitude arc</span>
                <Switch
                  checked={showAltitudes}
                  onCheckedChange={setShowAltitudes}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
