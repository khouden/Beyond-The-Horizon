"use client";

import React, { useCallback, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
import { ObserverFigure } from "@/components/graphics/observer";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { clamp } from "@/lib/science/constants";
import { calculateShipOcclusion } from "@/lib/science/geometry";
import { formatLengthSI } from "@/lib/science/units";

export const HORIZON_MATH: ExperimentMathSection = {
  summary:
    "Because ocean water forms an opaque curved surface, your line of sight grazes the horizon at distance d and passes above the lower part of ships farther away.",
  formulas: [
    {
      label: "Geometric Horizon Distance",
      latex: "d = \\sqrt{2Rh + h^2}",
      description:
        "Straight-line distance from an observer at elevation h to the horizon.",
    },
    {
      label: "Hidden Hull Height Beyond Horizon",
      latex:
        "H = R\\left[\\sec(\\theta - \\alpha) - 1\\right], \\quad \\theta = \\frac{D}{R},\\; \\alpha = \\arccos\\!\\left(\\frac{R}{R+h}\\right)",
      description:
        "Lower height H hidden behind Earth's curved ocean when θ > α.",
    },
  ],
  variables: [
    { symbol: "h", meaning: "Observer eye height", unit: "m" },
    { symbol: "D", meaning: "Ship distance from observer", unit: "m" },
    { symbol: "H", meaning: "Hidden lower ship height", unit: "m" },
  ],
  assumptions: [
    "Default model assumes straight-line light rays (k = 0) over a smooth sphere (R = 6,371 km).",
    "Decorative wave ripples illustrate water texture and do not alter the idealized geometric horizon calculation.",
  ],
  workedExample:
    "From h = 1.7 m eye height, the horizon sits at ~4.65 km. At 20 km distance, ~18.5 m of a 32 m sailboat is hidden below the horizon.",
};

export function HorizonLab() {
  const experiment = EXPERIMENT_BY_SLUG["horizon"];

  const [shipDistanceKm, setShipDistanceKm] = useState(18);
  const [observerHeightM, setObserverHeightM] = useState(1.7);
  const [shipHeightM, setShipHeightM] = useState(32);
  const [opticalZoom, setOpticalZoom] = useState(5);
  const [showLineOfSight, setShowLineOfSight] = useState(true);
  const [compareFlat, setCompareFlat] = useState(false);
  const [useRefraction, setUseRefraction] = useState(false);
  const [hasClimbedAfterHiding, setHasClimbedAfterHiding] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingBoat, setDraggingBoat] = useState(false);

  const occlusion = calculateShipOcclusion({
    observerHeightM,
    shipDistanceM: shipDistanceKm * 1000,
    shipHeightM,
    refractionCoefficient: useRefraction ? 0.13 : 0,
  });

  const handleReset = useCallback(() => {
    setShipDistanceKm(18);
    setObserverHeightM(1.7);
    setShipHeightM(32);
    setOpticalZoom(5);
    setShowLineOfSight(true);
    setCompareFlat(false);
    setUseRefraction(false);
    setHasClimbedAfterHiding(false);
  }, []);

  // Diagram geometry (760 x 360)
  const diagW = 760;
  const diagH = 340;
  const obsX = 76;
  const maxKm = 80;
  const xForKm = (km: number) =>
    obsX + (clamp(km, 0, maxKm) / maxKm) * (diagW - 130);
  const kmForX = (px: number) =>
    clamp(((px - obsX) / (diagW - 130)) * maxKm, 0.5, maxKm);

  const visualArcDrop = (km: number) => 0.011 * km * km;
  const baseSeaY = 205;
  const obsEyeLift = Math.max(6, Math.sqrt(observerHeightM) * 3.8);
  const obsEyeY = baseSeaY - obsEyeLift;

  const horizonKm = clamp(occlusion.horizonArcDistanceM / 1000, 0.2, 75);
  const horizonX = xForKm(horizonKm);
  const horizonY = baseSeaY + visualArcDrop(horizonKm);

  const shipX = xForKm(shipDistanceKm);
  const shipBaseY = baseSeaY + visualArcDrop(shipDistanceKm);
  const shipDrawH = clamp(shipHeightM * 1.15, 24, 92);

  const slope = (horizonY - obsEyeY) / Math.max(1, horizonX - obsX);
  const rayEndX = diagW - 24;
  const rayEndY = obsEyeY + slope * (rayEndX - obsX);

  const seaPath = Array.from({ length: 65 }, (_, i) => {
    const km = (i / 64) * maxKm;
    return `${i === 0 ? "M" : "L"} ${xForKm(km).toFixed(1)} ${(baseSeaY + visualArcDrop(km)).toFixed(1)}`;
  }).join(" ");

  // Binocular lens inset (center at 590, 96, r = 76)
  const lensCx = 625;
  const lensCy = 96;
  const lensR = 76;
  const lensHorizonY = lensCy + 16;
  const lensPxPerM = (2.2 * opticalZoom) / Math.max(1, shipDistanceKm);
  const lensShipH = shipHeightM * lensPxPerM;
  const lensHiddenPx = compareFlat ? 0 : occlusion.hiddenHeightM * lensPxPerM;
  const lensShipBaseY = lensHorizonY + lensHiddenPx;

  const updateBoatFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * diagW;
    setShipDistanceKm(Math.round(kmForX(x) * 2) / 2);
  };

  const hintMessage = compareFlat
    ? "Flat ocean mode: nothing gets hidden—the whole boat stays visible forever!"
    : !occlusion.isBeyondHorizon
    ? "All clear! Sail the boat farther right past the horizon!"
    : observerHeightM < 20
    ? "Where's the bottom of the boat? Try climbing higher!"
    : "Look! Climbing higher pushed the horizon back and revealed more hull!";

  const discovered =
    !compareFlat &&
    (occlusion.hiddenHeightM >= shipHeightM * 0.3 || hasClimbedAfterHiding);

  return (
    <ExperimentShell
      experiment={experiment}
      math={HORIZON_MATH}
      liveMathResult={
        <p>
          Observer height {observerHeightM.toFixed(1)} m → horizon at{" "}
          <strong>{formatLengthSI(occlusion.horizonDistanceM, 2)}</strong>. At{" "}
          {shipDistanceKm.toFixed(1)} km,{" "}
          <strong>{formatLengthSI(occlusion.hiddenHeightM, 2)}</strong> of the
          boat is hidden below the horizon.
        </p>
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage={hintMessage}
        discovered={discovered}
        discoveryTitle={experiment.discoveryTitle}
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        exaggerationNotice="Curvature shown exaggerated so the boat is easy to see"
        topOverlay={
          <span className="font-display rounded-full bg-surface/95 px-4 py-1 text-sm sm:text-base font-extrabold text-foreground shadow-xs border border-border">
            {compareFlat
              ? "Flat comparison: 100% visible"
              : occlusion.isBeyondHorizon
              ? `${Math.round(100 - occlusion.visibilityPercent)}% hidden behind water`
              : "100% visible"}
          </span>
        }
        visualization={
          <div className="relative bg-gradient-to-b from-[#EAF6FD] to-[#F7FBFF] select-none">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${diagW} ${diagH}`}
              onPointerMove={(e) => {
                if (draggingBoat) updateBoatFromPointer(e.clientX);
              }}
              onPointerUp={() => setDraggingBoat(false)}
              onPointerLeave={() => setDraggingBoat(false)}
              className="w-full h-auto max-h-[480px] touch-pan-y"
              role="img"
              aria-label="Interactive ocean horizon showing observer on cliff, sailboat, and binocular view"
            >
              <defs>
                <clipPath id="binocular-lens-clip">
                  <circle cx={lensCx} cy={lensCy} r={lensR} />
                </clipPath>
                <clipPath id="binocular-above-water">
                  <rect
                    x={lensCx - lensR}
                    y={lensCy - lensR}
                    width={lensR * 2}
                    height={lensHorizonY - (lensCy - lensR)}
                  />
                </clipPath>
              </defs>

              {/* Soft Sun & Clouds */}
              <circle cx={175} cy={58} r={22} fill="#FFD166" fillOpacity={0.65} />

              {/* Flat surface comparison dashed line */}
              {compareFlat && (
                <line
                  x1={obsX}
                  y1={baseSeaY}
                  x2={diagW - 20}
                  y2={baseSeaY}
                  stroke="#64748B"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}

              {/* Curved Ocean Fill */}
              <path
                d={`M 0 ${baseSeaY} L ${obsX} ${baseSeaY} ${seaPath.replace(/^M/, "L")} L ${xForKm(maxKm)} ${diagH} L 0 ${diagH} Z`}
                fill="#56B5E9"
                fillOpacity={0.28}
              />
              <path
                d={`M 0 ${baseSeaY} L ${obsX} ${baseSeaY} ${seaPath.replace(/^M/, "L")}`}
                fill="none"
                stroke="#2E86C1"
                strokeWidth={3}
              />

              {/* Observer Cliff & Friendly Character */}
              <rect
                x={obsX - 24}
                y={obsEyeY + 20}
                width={48}
                height={Math.max(0, baseSeaY - (obsEyeY + 20))}
                rx={6}
                fill="#65C995"
              />
              <ObserverFigure
                x={obsX}
                y={obsEyeY + 22}
                height={24}
                color="#202B3C"
              />
              {/* Tiny binoculars held by observer */}
              <rect x={obsX + 2} y={obsEyeY + 1} width={7} height={3.5} rx={1} fill="#4676F5" />

              {/* Line of Sight Ray */}
              {showLineOfSight && (
                <line
                  x1={obsX + 9}
                  y1={obsEyeY + 2}
                  x2={rayEndX}
                  y2={Math.min(diagH - 6, rayEndY)}
                  stroke="#FF9566"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}

              {/* Horizon Point */}
              <circle
                cx={horizonX}
                cy={horizonY}
                r={5.5}
                fill="#4676F5"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <text
                x={horizonX + 8}
                y={horizonY + 20}
                textAnchor="start"
                fill="#1C6EA4"
                fontSize="11"
                fontWeight="700"
              >
                Horizon ({formatLengthSI(occlusion.horizonDistanceM, 1)})
              </text>

              {/* Draggable Playful Sailboat */}
              <g
                transform={`translate(${shipX}, ${shipBaseY})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingBoat(true);
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                {/* Invisible hit target for easy touch drag */}
                <rect x={-26} y={-shipDrawH - 12} width={52} height={shipDrawH + 22} fill="transparent" />
                {/* Hull */}
                <path
                  d={`M -20 ${-shipDrawH * 0.28} L 20 ${-shipDrawH * 0.28} L 14 0 L -14 0 Z`}
                  fill="#FF9566"
                  stroke="#202B3C"
                  strokeWidth={1.5}
                />
                {/* Mast */}
                <line
                  x1={0}
                  y1={-shipDrawH * 0.28}
                  x2={0}
                  y2={-shipDrawH}
                  stroke="#202B3C"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
                {/* Sail */}
                <polygon
                  points={`2,${-shipDrawH + 4} 20,${-shipDrawH * 0.34} 2,${-shipDrawH * 0.34}`}
                  fill="#FFFFFF"
                  stroke="#202B3C"
                  strokeWidth={1.5}
                />
                <text
                  x={0}
                  y={-shipDrawH - 10}
                  textAnchor="middle"
                  fill="#202B3C"
                  fontSize="11"
                  fontWeight="700"
                >
                  Drag boat ({shipDistanceKm.toFixed(0)} km)
                </text>
              </g>

              {/* Binocular Lens Close-Up */}
              <g>
                <circle
                  cx={lensCx}
                  cy={lensCy}
                  r={lensR + 4}
                  fill="#202B3C"
                />
                <g clipPath="url(#binocular-lens-clip)">
                  <rect
                    x={lensCx - lensR}
                    y={lensCy - lensR}
                    width={lensR * 2}
                    height={lensR * 2}
                    fill="#DFF1FD"
                  />
                  {/* Boat clipped behind opaque water */}
                  <g
                    clipPath={
                      occlusion.isBeyondHorizon && !compareFlat
                        ? "url(#binocular-above-water)"
                        : undefined
                    }
                  >
                    <g transform={`translate(${lensCx}, ${lensShipBaseY})`}>
                      <path
                        d={`M ${-lensShipH * 0.55} ${-lensShipH * 0.28} L ${lensShipH * 0.55} ${-lensShipH * 0.28} L ${lensShipH * 0.4} 0 L ${-lensShipH * 0.4} 0 Z`}
                        fill="#FF9566"
                        stroke="#202B3C"
                        strokeWidth={1.5}
                      />
                      <line
                        x1={0}
                        y1={-lensShipH * 0.28}
                        x2={0}
                        y2={-lensShipH}
                        stroke="#202B3C"
                        strokeWidth={Math.max(2, lensShipH * 0.05)}
                      />
                      <polygon
                        points={`2,${-lensShipH + 2} ${lensShipH * 0.5},${-lensShipH * 0.34} 2,${-lensShipH * 0.34}`}
                        fill="#FFFFFF"
                        stroke="#202B3C"
                        strokeWidth={1.2}
                      />
                    </g>
                  </g>
                  {/* Opaque Ocean Water */}
                  <rect
                    x={lensCx - lensR}
                    y={lensHorizonY}
                    width={lensR * 2}
                    height={lensR * 2}
                    fill="#56B5E9"
                  />
                  <line
                    x1={lensCx - lensR}
                    y1={lensHorizonY}
                    x2={lensCx + lensR}
                    y2={lensHorizonY}
                    stroke="#2E86C1"
                    strokeWidth={2}
                  />
                </g>
                <text
                  x={lensCx}
                  y={lensCy + lensR + 18}
                  textAnchor="middle"
                  fill="#202B3C"
                  fontSize="11"
                  fontWeight="700"
                >
                  Binocular View ({opticalZoom}×)
                </text>
              </g>
            </svg>
          </div>
        }
        primaryControls={
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-bold">
                <span id="ship-distance-label">Ship Distance</span>
                <span className="text-primary">{shipDistanceKm.toFixed(1)} km</span>
              </div>
              <Slider
                aria-labelledby="ship-distance-label"
                label="Ship distance"
                accentColor={experiment.accentColor}
                min={0.5}
                max={80}
                step={0.5}
                value={[shipDistanceKm]}
                onValueChange={([v]) => setShipDistanceKm(v)}
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-sm font-bold">
                <span id="observer-height-label">Climb Higher</span>
                <span className="text-primary">{observerHeightM.toFixed(1)} m</span>
              </div>
              <Slider
                aria-labelledby="observer-height-label"
                label="Observer height"
                accentColor="#65C995"
                min={0.5}
                max={300}
                step={0.5}
                value={[observerHeightM]}
                onValueChange={([v]) => {
                  if (occlusion.isBeyondHorizon && v > 20) {
                    setHasClimbedAfterHiding(true);
                  }
                  setObserverHeightM(v);
                }}
              />
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 text-xs font-semibold items-center">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Binocular zoom</span>
                <span>{opticalZoom}×</span>
              </div>
              <Slider
                label="Optical zoom"
                min={1}
                max={15}
                step={1}
                value={[opticalZoom]}
                onValueChange={([v]) => setOpticalZoom(v)}
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Boat height</span>
                <span>{shipHeightM} m</span>
              </div>
              <Slider
                label="Ship height"
                min={10}
                max={80}
                step={2}
                value={[shipHeightM]}
                onValueChange={([v]) => setShipHeightM(v)}
              />
            </div>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Compare ideal flat surface</span>
              <Switch checked={compareFlat} onCheckedChange={setCompareFlat} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Air refraction (k=0.13)</span>
              <Switch checked={useRefraction} onCheckedChange={setUseRefraction} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show sight line</span>
              <Switch
                checked={showLineOfSight}
                onCheckedChange={setShowLineOfSight}
              />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
