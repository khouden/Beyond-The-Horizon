"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ScienceTooltip } from "@/components/ui/tooltip";
import {
  ExperimentLaboratory,
  type LearningMode,
} from "@/components/simulation/experiment-laboratory";
import { ExperimentShell, type ExperimentMathSection } from "@/components/experiments/experiment-shell";
import { ObserverFigure } from "@/components/graphics/observer";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import {
  EARTH_MEAN_DIAMETER_M,
  EARTH_MEAN_RADIUS_M,
  clamp,
} from "@/lib/science/constants";
import {
  calculateChordSagitta,
  calculateTangentDrop,
} from "@/lib/science/geometry";
import { formatLengthSI, formatScientificRatio } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const MIN_VIEW_M = 5;
const MAX_VIEW_M = 25_000_000;
const MIN_LOG = Math.log10(MIN_VIEW_M);
const MAX_LOG = Math.log10(MAX_VIEW_M);

const SCALE_PRESETS = [
  { label: "Planet", widthM: 24_500_000, desc: "12,742 km ∅" },
  { label: "Continent", widthM: 5_000_000, desc: "5,000 km" },
  { label: "Region", widthM: 500_000, desc: "500 km" },
  { label: "City", widthM: 50_000, desc: "50 km" },
  { label: "Landscape", widthM: 5_000, desc: "5 km" },
  { label: "Neighborhood", widthM: 500, desc: "500 m" },
  { label: "Street", widthM: 50, desc: "50 m" },
  { label: "Human", widthM: 5, desc: "5 m" },
];

const GUIDED_STEP_WIDTHS = [24_500_000, 500_000, 50_000, 5];

export const EARTH_SCALE_MATH: ExperimentMathSection = {
  summary:
    "Because Earth's mean radius R is 6,371,000 m, the vertical drop below a straight tangent line grows quadratically with horizontal distance x. Over small human scales, x² is tiny compared to 2R, making the curve virtually flat.",
  formulas: [
    {
      label: "Exact Tangent Drop (Numerically Stable)",
      latex: "h = R - \\sqrt{R^2 - x^2} = \\frac{x^2}{R + \\sqrt{R^2 - x^2}}",
      description:
        "Rationalizing the numerator avoids catastrophic floating-point cancellation when x ≪ R.",
    },
    {
      label: "Small-Distance Parabolic Approximation",
      latex: "h \\approx \\frac{x^2}{2R}",
      description:
        "Accurate to within 0.01% for horizontal distances up to several hundred kilometers.",
    },
    {
      label: "Chord Sagitta (Spanning Width L)",
      latex: "s = R - \\sqrt{R^2 - (L/2)^2}",
      description:
        "Measures the bulge height at the center of a straight chord of total width L.",
    },
  ],
  variables: [
    { symbol: "R", meaning: "Mean spherical Earth radius", unit: "6,371,000 m" },
    { symbol: "x", meaning: "Horizontal distance along tangent", unit: "m" },
    { symbol: "h", meaning: "Surface drop below tangent line", unit: "m" },
    { symbol: "L", meaning: "Total chord span width", unit: "m" },
    { symbol: "s", meaning: "Midpoint chord sagitta", unit: "m" },
  ],
  assumptions: [
    "Models Earth as a smooth sphere with mean radius R = 6,371 km (actual Earth is slightly oblate by ~0.33%).",
    "Local terrain elevation and buildings are neglected except as schematic scale cues.",
  ],
  workedExample:
    "At x = 1,000 m (1 km) from the tangent point, h = 1000² / (2 × 6,371,000) ≈ 0.0785 m (7.85 cm). Across a 5 m human-scale frame (x = 2.5 m), h ≈ 2.5² / (2 × 6,371,000) ≈ 0.00000049 m (0.49 μm).",
};

function chooseNiceScaleBar(viewWidthM: number): number {
  const target = viewWidthM * 0.22;
  const pow = Math.pow(10, Math.floor(Math.log10(target)));
  const norm = target / pow;
  if (norm >= 5) return 5 * pow;
  if (norm >= 2) return 2 * pow;
  return pow;
}

export function EarthScaleLab() {
  const experiment = EXPERIMENT_BY_SLUG["earth-scale"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [logWidth, setLogWidth] = useState<number>(Math.log10(24_500_000));
  const [isPlaying, setIsPlaying] = useState(false);
  const [humanHeightM, setHumanHeightM] = useState(1.7);
  const [showTangent, setShowTangent] = useState(true);
  const [showCenter, setShowCenter] = useState(true);
  const [showCurvatureAnnotation, setShowCurvatureAnnotation] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [exaggerateCurvature, setExaggerateCurvature] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const viewWidthM = Math.pow(10, clamp(logWidth, MIN_LOG, MAX_LOG));
  const effectiveRadiusM = exaggerateCurvature
    ? EARTH_MEAN_RADIUS_M / 50
    : EARTH_MEAN_RADIUS_M;

  // Smooth guided auto-zoom loop
  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setLogWidth((prev) => {
        const next = prev - dt * 0.42;
        if (next <= MIN_LOG) {
          setIsPlaying(false);
          return MIN_LOG;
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
      setActiveStepIndex(0);
      setLogWidth(Math.log10(GUIDED_STEP_WIDTHS[0]));
    }
  };

  const handleStepChange = (index: number) => {
    setIsPlaying(false);
    setActiveStepIndex(index);
    setLogWidth(Math.log10(GUIDED_STEP_WIDTHS[index] ?? 500_000));
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setMode("explore");
    setActiveStepIndex(0);
    setLogWidth(Math.log10(24_500_000));
    setHumanHeightM(1.7);
    setShowTangent(true);
    setShowCenter(true);
    setShowCurvatureAnnotation(true);
    setShowAnnotations(true);
    setExaggerateCurvature(false);
  }, []);

  const handleRestart = () => {
    setLogWidth(Math.log10(24_500_000));
    setIsPlaying(true);
  };

  const zoomByFactor = (factor: number) => {
    setIsPlaying(false);
    setLogWidth((prev) => clamp(prev + Math.log10(factor), MIN_LOG, MAX_LOG));
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Allow normal page scroll unless user explicitly zooms inside the canvas
    if (Math.abs(e.deltaY) < 1) return;
    e.preventDefault();
    setIsPlaying(false);
    const step = e.deltaY > 0 ? 0.12 : -0.12;
    setLogWidth((prev) => clamp(prev + step, MIN_LOG, MAX_LOG));
  };

  // Geometry calculation in 800 x 500 SVG viewport
  const svgW = 800;
  const svgH = 500;
  const cx = svgW / 2;
  const pxPerMeter = svgW / viewWidthM;
  const radiusPx = effectiveRadiusM * pxPerMeter;

  // Position Earth cleanly: when the full globe fits, center vertically; when zoomed in, anchor top limb at y = 245
  const isFullPlanetView = radiusPx <= 225;
  const surfaceY = isFullPlanetView ? svgH / 2 - radiusPx : 245;
  const centerY = surfaceY + radiusPx;

  const halfSpanM = Math.min(viewWidthM / 2, effectiveRadiusM);
  const edgeTangentDropM = calculateTangentDrop(halfSpanM, effectiveRadiusM);
  const trueEdgeTangentDropM = calculateTangentDrop(
    Math.min(viewWidthM / 2, EARTH_MEAN_RADIUS_M),
    EARTH_MEAN_RADIUS_M
  );
  const trueChordSagittaM = calculateChordSagitta(
    Math.min(viewWidthM, EARTH_MEAN_DIAMETER_M),
    EARTH_MEAN_RADIUS_M
  );

  // Build exact local curved surface path without large-circle floating-point drift
  const surfacePath = useMemo(() => {
    if (radiusPx <= 1600) {
      return null; // Use exact <circle> primitive for planetary/continental scales
    }
    const samples = 140;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const sx = (i / samples) * svgW;
      const dxM = (sx - cx) / pxPerMeter;
      const dropM = calculateTangentDrop(dxM, effectiveRadiusM);
      const sy = surfaceY + dropM * pxPerMeter;
      pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(2)} ${sy.toFixed(2)}`);
    }
    pts.push(`L ${svgW} ${svgH + 40} L 0 ${svgH + 40} Z`);
    return pts.join(" ");
  }, [radiusPx, svgW, svgH, cx, pxPerMeter, effectiveRadiusM, surfaceY]);

  // Scale bar
  const scaleBarM = chooseNiceScaleBar(viewWidthM);
  const scaleBarPx = scaleBarM * pxPerMeter;

  // Human height in pixels (clamped visibly when zoomed way out with a marker)
  const humanPx = humanHeightM * pxPerMeter;
  const landmarkBuildingHeightM = 140; // ~40-story tower
  const buildingPx = landmarkBuildingHeightM * pxPerMeter;
  const houseHeightM = 7;
  const housePx = houseHeightM * pxPerMeter;

  // Edge drop pixel height for annotation
  const edgeDropPx = Math.min(180, edgeTangentDropM * pxPerMeter);

  const measurements = [
    {
      label: "Visible Width",
      value: formatLengthSI(viewWidthM, viewWidthM >= 1000 ? 0 : 1),
      accent: "primary" as const,
    },
    {
      label: "Tangent Drop (at edge)",
      value: formatLengthSI(trueEdgeTangentDropM, 3),
      accent: "highlight" as const,
      note: `x = ${formatLengthSI(Math.min(viewWidthM / 2, EARTH_MEAN_RADIUS_M), 1)}`,
    },
    {
      label: "Chord Sagitta (full span)",
      value: formatLengthSI(trueChordSagittaM, 3),
    },
    {
      label: "Earth : Human Ratio",
      value: formatScientificRatio(EARTH_MEAN_DIAMETER_M / humanHeightM),
    },
    {
      label: "Reference Human",
      value: `${humanHeightM.toFixed(2)} m`,
    },
    {
      label: "Zoom Scale Factor",
      value: `1 : ${Math.round(viewWidthM / 0.2).toLocaleString("en-US")}`,
      note: "Relative to ~20 cm screen",
    },
  ];

  return (
    <ExperimentShell
      experiment={experiment}
      activeStepIndex={mode === "guided" ? activeStepIndex : undefined}
      onSelectGuidedStep={(idx) => {
        setMode("guided");
        handleStepChange(idx);
      }}
      math={EARTH_SCALE_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          At current half-span x ={" "}
          <strong>{formatLengthSI(Math.min(viewWidthM / 2, EARTH_MEAN_RADIUS_M), 2)}</strong>,
          spherical tangent drop h ={" "}
          <strong>{formatLengthSI(trueEdgeTangentDropM, 3)}</strong>.
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Drag the logarithmic zoom slider, pick a scale stage, or scroll inside the diagram to zoom from planet to person."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={handleStepChange}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={handleRestart}
        onReset={handleReset}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((s) => !s)}
        measurements={measurements}
        measurementColumns={3}
        darkCanvas={viewWidthM > 1_200_000}
        exaggerationNotice={
          exaggerateCurvature
            ? "CURVATURE EXAGGERATED 50× (Effective R = 127.4 km — illustrative only)"
            : undefined
        }
        legend={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-ocean" /> Ocean crust
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-land" /> Land surface
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-highlight" />{" "}
              Local horizontal tangent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" /> Tangent contact point
            </span>
          </div>
        }
        visualization={
          <div
            onWheel={handleWheel}
            className="relative h-full w-full select-none flex items-center justify-center"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-full w-full max-h-[540px]"
              role="img"
              aria-label={`Earth cross-section at ${formatLengthSI(viewWidthM)} visible width`}
            >
              {/* Atmosphere band when zoomed out */}
              {radiusPx <= 1600 && (
                <circle
                  cx={cx}
                  cy={centerY}
                  r={radiusPx + Math.max(4, 110_000 * pxPerMeter)}
                  fill="#6ea8e5"
                  fillOpacity={0.14}
                />
              )}

              {/* Earth surface */}
              {radiusPx <= 1600 ? (
                <g>
                  <circle cx={cx} cy={centerY} r={radiusPx} fill="#2866AD" />
                  {/* Subtle land arc band along upper crust */}
                  <circle
                    cx={cx}
                    cy={centerY}
                    r={Math.max(1, radiusPx - 1.5)}
                    fill="none"
                    stroke="#74A68C"
                    strokeWidth={Math.min(10, Math.max(3, radiusPx * 0.045))}
                  />
                </g>
              ) : (
                surfacePath && (
                  <g>
                    <path d={surfacePath} fill="#2866AD" />
                    <path
                      d={surfacePath.replace(/ L 800 540 L 0 540 Z$/, "")}
                      fill="none"
                      stroke="#74A68C"
                      strokeWidth={6}
                    />
                  </g>
                )
              )}

              {/* Earth Center marker */}
              {showCenter && radiusPx <= 1600 && (
                <g>
                  <line
                    x1={cx}
                    y1={surfaceY}
                    x2={cx}
                    y2={centerY}
                    stroke="#94A3B8"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                  />
                  <circle cx={cx} cy={centerY} r={4} fill="#E9B949" />
                  {showAnnotations && (
                    <text
                      x={cx + 10}
                      y={centerY + 4}
                      fill={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      Earth Center (R = {formatLengthSI(effectiveRadiusM, 0)})
                    </text>
                  )}
                </g>
              )}

              {/* Off-screen center cue when zoomed in */}
              {showCenter && radiusPx > 1600 && showAnnotations && (
                <g transform={`translate(${cx}, ${svgH - 28})`}>
                  <line
                    x1={0}
                    y1={-22}
                    x2={0}
                    y2={-4}
                    stroke="rgba(255,255,255,0.65)"
                    strokeWidth={1.25}
                    strokeDasharray="3 3"
                  />
                  <text
                    x={0}
                    y={10}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    ↓ Earth Center {formatLengthSI(effectiveRadiusM, 0)} below
                  </text>
                </g>
              )}

              {/* Local Horizontal Tangent Reference Line */}
              {showTangent && (
                <g>
                  <line
                    x1={0}
                    y1={surfaceY}
                    x2={svgW}
                    y2={surfaceY}
                    stroke="#D97745"
                    strokeWidth={1.75}
                    strokeDasharray="6 4"
                  />
                  {showAnnotations && (
                    <text
                      x={20}
                      y={surfaceY - 10}
                      fill="#D97745"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      Tangent plane (local flat reference)
                    </text>
                  )}
                </g>
              )}

              {/* Curvature Deviation Measurement Bracket near right edge */}
              {showCurvatureAnnotation &&
                showTangent &&
                edgeDropPx >= 4 &&
                radiusPx > 1600 && (
                  <g>
                    <line
                      x1={svgW - 32}
                      y1={surfaceY}
                      x2={svgW - 32}
                      y2={surfaceY + edgeDropPx}
                      stroke="#D97745"
                      strokeWidth={2}
                    />
                    <line
                      x1={svgW - 38}
                      y1={surfaceY}
                      x2={svgW - 26}
                      y2={surfaceY}
                      stroke="#D97745"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={svgW - 38}
                      y1={surfaceY + edgeDropPx}
                      x2={svgW - 26}
                      y2={surfaceY + edgeDropPx}
                      stroke="#D97745"
                      strokeWidth={1.5}
                    />
                    {showAnnotations && (
                      <text
                        x={svgW - 44}
                        y={surfaceY + Math.max(16, edgeDropPx / 2)}
                        textAnchor="end"
                        fill={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                        fontSize="11"
                        fontFamily="var(--font-mono)"
                        fontWeight="600"
                      >
                        Drop: {formatLengthSI(edgeTangentDropM, 2)}
                      </text>
                    )}
                  </g>
                )}

              {/* Secondary Scenery Landmarks at appropriate zoom levels */}
              {buildingPx >= 3 && buildingPx <= 420 && (
                <g
                  transform={`translate(${cx - 95}, ${
                    surfaceY +
                    calculateTangentDrop(95 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                  opacity={0.75}
                >
                  <rect
                    x={-Math.max(4, buildingPx * 0.22)}
                    y={-buildingPx}
                    width={Math.max(8, buildingPx * 0.44)}
                    height={buildingPx}
                    fill="#64707B"
                  />
                  {showAnnotations && buildingPx > 18 && (
                    <text
                      x={0}
                      y={-buildingPx - 6}
                      textAnchor="middle"
                      fill="#64707B"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      140 m tower
                    </text>
                  )}
                </g>
              )}

              {housePx >= 5 && housePx <= 320 && (
                <g
                  transform={`translate(${cx + 110}, ${
                    surfaceY +
                    calculateTangentDrop(110 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                  opacity={0.8}
                >
                  <rect
                    x={-housePx * 0.7}
                    y={-housePx * 0.7}
                    width={housePx * 1.4}
                    height={housePx * 0.7}
                    fill="#94A3B8"
                  />
                  <polygon
                    points={`${-housePx * 0.85},${-housePx * 0.7} 0,${-housePx * 1.15} ${housePx * 0.85},${-housePx * 0.7}`}
                    fill="#64707B"
                  />
                </g>
              )}

              {/* Observer Human Silhouette */}
              {humanPx >= 6 ? (
                <g>
                  <ObserverFigure
                    x={cx}
                    y={surfaceY}
                    height={Math.min(260, humanPx)}
                    color="#171C21"
                  />
                  {showAnnotations && (
                    <text
                      x={cx + 18}
                      y={surfaceY - Math.min(220, humanPx * 0.75)}
                      fill="#171C21"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      Observer ({humanHeightM.toFixed(2)} m)
                    </text>
                  )}
                </g>
              ) : (
                <g>
                  <circle
                    cx={cx}
                    cy={surfaceY}
                    r={4.5}
                    fill="#245BDB"
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                  {showAnnotations && (
                    <text
                      x={cx + 10}
                      y={surfaceY - 12}
                      fill={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      Observer location ({humanHeightM.toFixed(1)} m — sub-pixel)
                    </text>
                  )}
                </g>
              )}

              {/* Scale Bar (anchored bottom-left so it never overlaps tangent line) */}
              <g transform={`translate(24, ${svgH - 26})`}>
                <line
                  x1={0}
                  y1={0}
                  x2={scaleBarPx}
                  y2={0}
                  stroke={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                  strokeWidth={2}
                />
                <line
                  x1={0}
                  y1={-5}
                  x2={0}
                  y2={5}
                  stroke={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                  strokeWidth={2}
                />
                <line
                  x1={scaleBarPx}
                  y1={-5}
                  x2={scaleBarPx}
                  y2={5}
                  stroke={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={-10}
                  fill={viewWidthM > 1_200_000 ? "#FFFFFF" : "#171C21"}
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  Scale: {formatLengthSI(scaleBarM, 0)}
                </text>
              </g>
            </svg>

            {/* Quick Zoom Buttons */}
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => zoomByFactor(0.4)}
                aria-label="Zoom in"
                disabled={viewWidthM <= MIN_VIEW_M + 0.05}
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => zoomByFactor(2.5)}
                aria-label="Zoom out"
                disabled={viewWidthM >= MAX_VIEW_M - 1000}
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="earth-scale-zoom-slider"
                  className="font-medium text-foreground flex items-center gap-1.5"
                >
                  Logarithmic Zoom
                  <ScienceTooltip
                    term="Logarithmic scale"
                    explanation="Each equal step on this slider multiplies or divides the visible width by 10, letting you span from 16,000 km down to 5 m smoothly."
                  />
                </label>
                <span className="font-mono text-muted">
                  {formatLengthSI(viewWidthM, viewWidthM >= 1000 ? 0 : 1)}
                </span>
              </div>
              <Slider
                id="earth-scale-zoom-slider"
                label="Visible width logarithmic zoom"
                min={MIN_LOG}
                max={MAX_LOG}
                step={0.01}
                value={[logWidth]}
                onValueChange={([v]) => {
                  setIsPlaying(false);
                  setLogWidth(v);
                }}
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground">
                Scale Presets
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {SCALE_PRESETS.map((preset) => {
                  const active =
                    Math.abs(Math.log10(preset.widthM) - logWidth) < 0.18;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setLogWidth(Math.log10(preset.widthM));
                      }}
                      className={`rounded border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                          : "border-border bg-background text-foreground hover:border-foreground/30"
                      }`}
                    >
                      <span className="block">{preset.label}</span>
                      <span className="font-mono text-[10px] text-muted">
                        {preset.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="human-height-slider" className="font-medium">
                  Human Height
                </label>
                <span className="font-mono text-muted">
                  {humanHeightM.toFixed(2)} m
                </span>
              </div>
              <Slider
                id="human-height-slider"
                label="Reference human height"
                min={1.0}
                max={2.2}
                step={0.05}
                value={[humanHeightM]}
                onValueChange={([v]) => setHumanHeightM(v)}
              />
            </div>

            <div className="space-y-3 border-t border-border pt-4 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show tangent line</span>
                <Switch checked={showTangent} onCheckedChange={setShowTangent} />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show Earth center</span>
                <Switch checked={showCenter} onCheckedChange={setShowCenter} />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show curvature drop</span>
                <Switch
                  checked={showCurvatureAnnotation}
                  onCheckedChange={setShowCurvatureAnnotation}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="flex items-center gap-1.5">
                  Exaggerate curvature (50×)
                  <ScienceTooltip
                    term="Curvature exaggeration"
                    explanation="Compresses Earth's radius 50× visually so you can see where curvature sits—disabled by default for true mathematical geometry."
                  />
                </span>
                <Switch
                  checked={exaggerateCurvature}
                  onCheckedChange={setExaggerateCurvature}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
