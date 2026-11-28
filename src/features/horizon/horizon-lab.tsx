"use client";

import React, { useCallback, useEffect, useState } from "react";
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
import { ObserverFigure } from "@/components/graphics/observer";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { clamp } from "@/lib/science/constants";
import { calculateShipOcclusion } from "@/lib/science/geometry";
import { formatLengthSI } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const HORIZON_MATH: ExperimentMathSection = {
  summary:
    "Because ocean water forms an opaque curved surface, the observer's tangent line of sight grazes the horizon at distance d and then rises above the ocean beyond it, hiding the bottom H meters of distant vessels.",
  formulas: [
    {
      label: "Geometric Horizon Distance",
      latex: "d = \\sqrt{2Rh + h^2}",
      description:
        "Straight-line distance from an observer at elevation h to the tangent point on a sphere of radius R.",
    },
    {
      label: "Surface Arc Distance to Horizon",
      latex: "s = R \\arccos\\!\\left(\\frac{R}{R+h}\\right) = R\\arctan\\!\\left(\\frac{\\sqrt{2Rh+h^2}}{R}\\right)",
      description:
        "Arc distance along the curved surface from the observer's base to the horizon.",
    },
    {
      label: "Hidden Target Height Beyond Horizon",
      latex: "H = R\\left[\\sec(\\theta - \\alpha) - 1\\right], \\quad \\theta = \\frac{D}{R},\\; \\alpha = \\arccos\\!\\left(\\frac{R}{R+h}\\right)",
      description:
        "For θ > α, the lower H meters of a target at arc distance D fall geometrically below the tangent ray.",
    },
  ],
  variables: [
    { symbol: "h", meaning: "Observer eye height above sea level", unit: "m" },
    { symbol: "D", meaning: "Ship surface distance from observer", unit: "m" },
    { symbol: "d", meaning: "Straight-line horizon distance", unit: "m" },
    { symbol: "H", meaning: "Geometrically hidden lower height", unit: "m" },
    { symbol: "k", meaning: "Terrestrial refraction coefficient (optional)", unit: "dimensionless" },
  ],
  assumptions: [
    "Default mode assumes straight-line light rays (k = 0) over a smooth spherical ocean (R = 6,371 km).",
    "Optional standard atmospheric refraction (k ≈ 0.13) models mild downward bending of light rays in lower air layers.",
    "Real marine viewing is also influenced by swell height, thermal inversions (mirages), and haze.",
  ],
  workedExample:
    "At h = 1.7 m, d ≈ √(2 × 6,371,000 × 1.7) ≈ 4,654 m (4.65 km). For a 30 m ship at D = 20 km, θ − α ≈ 0.002409 rad, giving hidden height H ≈ 18.5 m (only the top 11.5 m remains visible).",
};

const GUIDED_SCENARIOS = [
  { shipDistanceKm: 2.5, observerHeightM: 1.7, shipHeightM: 32, zoom: 2 },
  { shipDistanceKm: 4.7, observerHeightM: 1.7, shipHeightM: 32, zoom: 3 },
  { shipDistanceKm: 22, observerHeightM: 1.7, shipHeightM: 32, zoom: 6 },
  { shipDistanceKm: 22, observerHeightM: 80, shipHeightM: 32, zoom: 6 },
];

export function HorizonLab() {
  const experiment = EXPERIMENT_BY_SLUG["horizon"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [shipDistanceKm, setShipDistanceKm] = useState(18);
  const [observerHeightM, setObserverHeightM] = useState(1.7);
  const [shipHeightM, setShipHeightM] = useState(32);
  const [opticalZoom, setOpticalZoom] = useState(4);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showLineOfSight, setShowLineOfSight] = useState(true);
  const [showHorizonPoint, setShowHorizonPoint] = useState(true);
  const [compareFlat, setCompareFlat] = useState(false);
  const [useRefraction, setUseRefraction] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setShipDistanceKm((prev) => {
        const next = prev + dt * 5.2;
        if (next >= 65) {
          setIsPlaying(false);
          return 65;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const handleModeChange = (nextMode: LearningMode) => {
    setMode(nextMode);
    if (nextMode === "guided") {
      setIsPlaying(false);
      applyScenario(0);
    }
  };

  const applyScenario = (idx: number) => {
    const s = GUIDED_SCENARIOS[idx] ?? GUIDED_SCENARIOS[0];
    setActiveStepIndex(idx);
    setShipDistanceKm(s.shipDistanceKm);
    setObserverHeightM(s.observerHeightM);
    setShipHeightM(s.shipHeightM);
    setOpticalZoom(s.zoom);
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setMode("explore");
    setActiveStepIndex(0);
    setShipDistanceKm(18);
    setObserverHeightM(1.7);
    setShipHeightM(32);
    setOpticalZoom(4);
    setShowLineOfSight(true);
    setShowHorizonPoint(true);
    setCompareFlat(false);
    setUseRefraction(false);
    setShowAnnotations(true);
  }, []);

  const handleRestart = () => {
    setShipDistanceKm(1);
    setIsPlaying(true);
  };

  const refractionK = useRefraction ? 0.13 : 0;
  const occlusion = calculateShipOcclusion({
    observerHeightM,
    shipDistanceM: shipDistanceKm * 1000,
    shipHeightM,
    refractionCoefficient: refractionK,
  });

  // Side-view diagram coordinates (exaggerated vertical curvature for visual legibility)
  const diagW = 780;
  const diagH = 260;
  const obsX = 72;
  const maxRangeKm = 100;
  const xForKm = (km: number) => obsX + (clamp(km, 0, maxRangeKm) / maxRangeKm) * (diagW - 120);

  // Visually exaggerated ocean arc drop so curvature is legible across 0..100 km
  const visualArcDrop = (km: number) => 0.0068 * km * km;
  const baseSeaY = 160;
  const obsGroundY = baseSeaY;
  const obsEyeLift = Math.max(4, Math.sqrt(observerHeightM) * 3.1);
  const obsEyeY = obsGroundY - obsEyeLift;

  const horizonKm = clamp(occlusion.horizonArcDistanceM / 1000, 0.2, 95);
  const horizonX = xForKm(horizonKm);
  const horizonY = baseSeaY + visualArcDrop(horizonKm);

  const shipX = xForKm(shipDistanceKm);
  const shipBaseY = baseSeaY + visualArcDrop(shipDistanceKm);
  const shipDrawHeight = clamp(shipHeightM * 0.85, 16, 76);

  // Tangent ray in visual side diagram passing through (obsX, obsEyeY) and tangent point (horizonX, horizonY)
  const slope = (horizonY - obsEyeY) / Math.max(1, horizonX - obsX);
  const rayAtShipY = obsEyeY + slope * (shipX - obsX);
  const rayEndX = diagW - 24;
  const rayEndY = obsEyeY + slope * (rayEndX - obsX);

  // Visual sea path
  const seaPath = Array.from({ length: 65 }, (_, i) => {
    const km = (i / 64) * maxRangeKm;
    const px = xForKm(km);
    const py = baseSeaY + visualArcDrop(km);
    return `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }).join(" ");

  // Observer Perspective View (angular geometry + geometric clipping below opaque horizon)
  const perspW = 780;
  const perspH = 250;
  const perspHorizonY = 148;
  // Scale factor: 32m ship at 5 km at 1x zoom ~ 16px, scales linearly with opticalZoom and 1/distance
  const distKmSafe = Math.max(0.5, shipDistanceKm);
  const perspPxPerMeter = (2.6 * opticalZoom) / distKmSafe;
  const perspShipTotalPx = shipHeightM * perspPxPerMeter;
  const perspHiddenPx = compareFlat ? 0 : occlusion.hiddenHeightM * perspPxPerMeter;
  const perspShipBaseY = perspHorizonY + perspHiddenPx;
  const perspShipW = Math.max(10, perspShipTotalPx * 1.1);

  const measurements = [
    {
      label: "Horizon Distance",
      value: formatLengthSI(occlusion.horizonDistanceM, 2),
      accent: "primary" as const,
      note: useRefraction ? "Includes k = 0.13 refraction" : "Pure vacuum geometry",
    },
    {
      label: "Ship Distance",
      value: `${shipDistanceKm.toFixed(1)} km`,
    },
    {
      label: "Hidden Hull Height",
      value: compareFlat
        ? "0.00 m (Flat)"
        : formatLengthSI(occlusion.hiddenHeightM, 2),
      accent: "highlight" as const,
    },
    {
      label: "Visible Height",
      value: formatLengthSI(
        compareFlat ? shipHeightM : occlusion.visibleHeightM,
        2
      ),
    },
    {
      label: "Visible Percentage",
      value: `${(compareFlat ? 100 : occlusion.visibilityPercent).toFixed(1)}%`,
    },
    {
      label: "Observer Elevation",
      value: formatLengthSI(observerHeightM, 1),
    },
  ];

  return (
    <ExperimentShell
      experiment={experiment}
      activeStepIndex={mode === "guided" ? activeStepIndex : undefined}
      onSelectGuidedStep={(idx) => {
        setMode("guided");
        applyScenario(idx);
      }}
      math={HORIZON_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          At h = {observerHeightM.toFixed(1)} m, horizon d ={" "}
          <strong>{formatLengthSI(occlusion.horizonDistanceM, 2)}</strong>. At D ={" "}
          {shipDistanceKm.toFixed(1)} km,{" "}
          <strong>{formatLengthSI(occlusion.hiddenHeightM, 2)}</strong> of the{" "}
          {shipHeightM} m ship sits below the tangent line of sight.
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Move the ship across the ocean, raise your observer elevation, and zoom the telescope to test bottom-up occlusion."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={applyScenario}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={handleRestart}
        onReset={handleReset}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((s) => !s)}
        measurements={measurements}
        measurementColumns={3}
        exaggerationNotice="Side diagram vertical curvature is exaggerated for legibility; numbers use exact spherical geometry."
        legend={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-highlight" />{" "}
              Tangent line of sight
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Horizon point
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-foreground" /> Visible ship
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 border border-dashed border-highlight bg-highlight/20" />{" "}
              Geometrically hidden hull
            </span>
          </div>
        }
        visualization={
          <div className="flex h-full w-full flex-col divide-y divide-border">
            {/* View 1: 2D Side-view Ray Diagram */}
            <div className="relative flex-1 bg-[#FAFBF8] p-2">
              <span className="absolute top-10 left-3 font-mono text-[10px] uppercase tracking-wider text-muted">
                1. Side-View Geometry (0–100 km)
              </span>
              <svg
                viewBox={`0 0 ${diagW} ${diagH}`}
                className="h-full w-full max-h-[250px]"
                role="img"
                aria-label="Side-view ray diagram showing observer elevation, tangent line of sight, horizon, and ship"
              >
                {/* Flat plane comparison line */}
                {compareFlat && (
                  <line
                    x1={obsX}
                    y1={baseSeaY}
                    x2={diagW - 20}
                    y2={baseSeaY}
                    stroke="#64707B"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                  />
                )}

                {/* Curved ocean fill */}
                <path
                  d={`M 0 ${baseSeaY} L ${obsX} ${baseSeaY} ${seaPath.replace(/^M/, "L")} L ${xForKm(maxRangeKm)} ${diagH} L 0 ${diagH} Z`}
                  fill="#2866AD"
                  fillOpacity={0.18}
                />
                <path
                  d={`M 0 ${baseSeaY} L ${obsX} ${baseSeaY} ${seaPath.replace(/^M/, "L")}`}
                  fill="none"
                  stroke="#2866AD"
                  strokeWidth={2.5}
                />

                {/* Observer stand / cliff */}
                <rect
                  x={obsX - 5}
                  y={obsEyeY + 12}
                  width={10}
                  height={Math.max(0, obsGroundY - (obsEyeY + 12))}
                  fill="#74A68C"
                />
                <ObserverFigure
                  x={obsX}
                  y={obsEyeY + 14}
                  height={16}
                  color="#171C21"
                />

                {/* Tangent Line of Sight */}
                {showLineOfSight && (
                  <line
                    x1={obsX}
                    y1={obsEyeY}
                    x2={rayEndX}
                    y2={Math.min(diagH - 6, rayEndY)}
                    stroke="#D97745"
                    strokeWidth={1.75}
                    strokeDasharray="6 4"
                  />
                )}

                {/* Horizon Tangent Point */}
                {showHorizonPoint && (
                  <g>
                    <circle
                      cx={horizonX}
                      cy={horizonY}
                      r={4.5}
                      fill="#245BDB"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                    {showAnnotations && (
                      <g>
                        <line
                          x1={horizonX}
                          y1={horizonY + 5}
                          x2={horizonX}
                          y2={horizonY + 26}
                          stroke="#245BDB"
                          strokeWidth={1}
                        />
                        <text
                          x={horizonX + 4}
                          y={horizonY + 38}
                          textAnchor="start"
                          fill="#1B4B82"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                          fontWeight="600"
                        >
                          Horizon ({formatLengthSI(occlusion.horizonDistanceM, 1)})
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* Ship at shipX, shipBaseY */}
                <g>
                  {/* Hidden ratio in side view */}
                  {(() => {
                    const hiddenRatio = compareFlat
                      ? 0
                      : occlusion.hiddenHeightM / shipHeightM;
                    const splitY =
                      shipBaseY - shipDrawHeight * hiddenRatio;
                    const topY = shipBaseY - shipDrawHeight;

                    return (
                      <>
                        {/* Full hull silhouette */}
                        <rect
                          x={shipX - 10}
                          y={shipBaseY - shipDrawHeight * 0.38}
                          width={20}
                          height={shipDrawHeight * 0.38}
                          fill={hiddenRatio > 0.38 ? "rgba(217,119,69,0.22)" : "#171C21"}
                          stroke={hiddenRatio > 0.38 ? "#D97745" : "none"}
                          strokeDasharray={hiddenRatio > 0.38 ? "2 2" : undefined}
                        />
                        {/* Mast */}
                        <line
                          x1={shipX}
                          y1={shipBaseY}
                          x2={shipX}
                          y2={topY}
                          stroke="#171C21"
                          strokeWidth={2}
                        />
                        {/* Sail / superstructure */}
                        <polygon
                          points={`${shipX},${topY + 2} ${shipX + 12},${shipBaseY - shipDrawHeight * 0.42} ${shipX},${shipBaseY - shipDrawHeight * 0.42}`}
                          fill="#171C21"
                        />
                        {/* Highlight hidden portion */}
                        {hiddenRatio > 0.01 && (
                          <line
                            x1={shipX - 14}
                            y1={splitY}
                            x2={shipX + 14}
                            y2={splitY}
                            stroke="#D97745"
                            strokeWidth={1.5}
                            strokeDasharray="3 2"
                          />
                        )}
                      </>
                    );
                  })()}
                  {showAnnotations && (
                    <text
                      x={shipX}
                      y={shipBaseY - shipDrawHeight - 8}
                      textAnchor="middle"
                      fill="#171C21"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      Ship ({shipDistanceKm.toFixed(0)} km)
                    </text>
                  )}
                </g>

                {showAnnotations && rayAtShipY > 0 && (
                  <text
                    x={obsX - 10}
                    y={obsEyeY + 4}
                    textAnchor="end"
                    fill="#171C21"
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                  >
                    h={observerHeightM.toFixed(1)}m
                  </text>
                )}
              </svg>
            </div>

            {/* View 2: Observer Perspective / Telescope View */}
            <div className="relative flex-1 bg-[#EDF3F9] p-2">
              <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  2. Observer Perspective ({opticalZoom.toFixed(1)}× Optical Zoom)
                </span>
                <span className="font-mono text-[10px] text-foreground bg-surface/85 px-2 py-0.5 rounded border border-border">
                  {compareFlat
                    ? "Flat-surface comparison: 0% occluded"
                    : occlusion.isBeyondHorizon
                    ? `${(100 - occlusion.visibilityPercent).toFixed(0)}% hidden behind water`
                    : "Entire hull in front of horizon"}
                </span>
              </div>

              <svg
                viewBox={`0 0 ${perspW} ${perspH}`}
                className="h-full w-full max-h-[245px]"
                role="img"
                aria-label="Observer telescope perspective showing geometric clipping of lower hull behind opaque ocean horizon"
              >
                <defs>
                  <clipPath id="above-horizon-clip">
                    <rect x={0} y={0} width={perspW} height={perspHorizonY} />
                  </clipPath>
                </defs>

                {/* Sky */}
                <rect x={0} y={0} width={perspW} height={perspHorizonY} fill="#E4EFFA" />

                {/* Distant ship drawn at perspShipBaseY and clipped by opaque ocean horizon */}
                <g
                  clipPath={
                    occlusion.isBeyondHorizon && !compareFlat
                      ? "url(#above-horizon-clip)"
                      : undefined
                  }
                >
                  <g
                    transform={`translate(${perspW / 2}, ${perspShipBaseY})`}
                  >
                    {/* Ship hull */}
                    <path
                      d={`M ${-perspShipW * 0.55} ${-perspShipTotalPx * 0.34} L ${perspShipW * 0.55} ${-perspShipTotalPx * 0.34} L ${perspShipW * 0.4} 0 L ${-perspShipW * 0.4} 0 Z`}
                      fill="#171C21"
                    />
                    {/* Bridge / Superstructure */}
                    <rect
                      x={-perspShipW * 0.24}
                      y={-perspShipTotalPx * 0.56}
                      width={perspShipW * 0.48}
                      height={perspShipTotalPx * 0.22}
                      fill="#35414D"
                    />
                    {/* Mast & Radar */}
                    <line
                      x1={0}
                      y1={-perspShipTotalPx * 0.56}
                      x2={0}
                      y2={-perspShipTotalPx}
                      stroke="#171C21"
                      strokeWidth={Math.max(1.5, perspShipTotalPx * 0.04)}
                    />
                    <rect
                      x={-perspShipW * 0.14}
                      y={-perspShipTotalPx * 0.88}
                      width={perspShipW * 0.28}
                      height={Math.max(2, perspShipTotalPx * 0.05)}
                      fill="#D97745"
                    />
                  </g>
                </g>

                {/* Opaque Ocean foreground below geometric horizon */}
                <rect
                  x={0}
                  y={perspHorizonY}
                  width={perspW}
                  height={perspH - perspHorizonY}
                  fill="#2866AD"
                />
                <line
                  x1={0}
                  y1={perspHorizonY}
                  x2={perspW}
                  y2={perspHorizonY}
                  stroke="#1B4B82"
                  strokeWidth={1.5}
                />

                {/* Reticle corners */}
                <g stroke="rgba(23,28,33,0.22)" strokeWidth={1.2} fill="none">
                  <path d="M 24 44 L 24 28 L 40 28" />
                  <path d={`M ${perspW - 24} 44 L ${perspW - 24} 28 L ${perspW - 40} 28`} />
                  <path d={`M 24 ${perspH - 24} L 24 ${perspH - 12} L 40 ${perspH - 12}`} />
                  <path
                    d={`M ${perspW - 24} ${perspH - 24} L ${perspW - 24} ${perspH - 12} L ${perspW - 40} ${perspH - 12}`}
                  />
                </g>
              </svg>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="ship-distance-slider" className="font-medium">
                  Ship Distance
                </label>
                <span className="font-mono text-muted">
                  {shipDistanceKm.toFixed(1)} km
                </span>
              </div>
              <Slider
                id="ship-distance-slider"
                label="Ship distance"
                min={0.5}
                max={100}
                step={0.5}
                value={[shipDistanceKm]}
                onValueChange={([v]) => {
                  setIsPlaying(false);
                  setShipDistanceKm(v);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="observer-height-slider" className="font-medium">
                  Observer Eye Height
                </label>
                <span className="font-mono text-muted">
                  {observerHeightM.toFixed(1)} m
                </span>
              </div>
              <Slider
                id="observer-height-slider"
                label="Observer eye height"
                min={0.5}
                max={500}
                step={0.5}
                value={[observerHeightM]}
                onValueChange={([v]) => setObserverHeightM(v)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="ship-height-slider" className="font-medium">
                  Ship Total Height
                </label>
                <span className="font-mono text-muted">
                  {shipHeightM.toFixed(0)} m
                </span>
              </div>
              <Slider
                id="ship-height-slider"
                label="Ship total height"
                min={5}
                max={100}
                step={1}
                value={[shipHeightM]}
                onValueChange={([v]) => setShipHeightM(v)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="optical-zoom-slider"
                  className="font-medium flex items-center gap-1"
                >
                  Optical Zoom
                  <ScienceTooltip
                    term="Optical zoom"
                    explanation="Zoom magnifies the visible masts above the horizon, but cannot restore parts geometrically hidden behind opaque ocean water."
                  />
                </label>
                <span className="font-mono text-muted">
                  {opticalZoom.toFixed(1)}×
                </span>
              </div>
              <Slider
                id="optical-zoom-slider"
                label="Telescope optical zoom"
                min={1}
                max={20}
                step={0.5}
                value={[opticalZoom]}
                onValueChange={([v]) => setOpticalZoom(v)}
              />
            </div>

            <div className="space-y-3 border-t border-border pt-4 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show line of sight</span>
                <Switch
                  checked={showLineOfSight}
                  onCheckedChange={setShowLineOfSight}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show horizon point</span>
                <Switch
                  checked={showHorizonPoint}
                  onCheckedChange={setShowHorizonPoint}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Compare ideal flat surface</span>
                <Switch
                  checked={compareFlat}
                  onCheckedChange={setCompareFlat}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="flex items-center gap-1">
                  Standard refraction (k=0.13)
                  <ScienceTooltip
                    term="Atmospheric refraction"
                    explanation="Cooler dense air near sea level bends light rays slightly downward (~7/6 effective radius), extending the visible horizon by ~8%."
                  />
                </span>
                <Switch
                  checked={useRefraction}
                  onCheckedChange={setUseRefraction}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
