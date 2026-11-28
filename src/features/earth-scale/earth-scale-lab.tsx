"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Play, Pause, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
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
  { label: "Human", widthM: 5 },
  { label: "Street", widthM: 80 },
  { label: "City", widthM: 20_000 },
  { label: "Country", widthM: 1_500_000 },
  { label: "Planet", widthM: 24_500_000 },
];

export const EARTH_SCALE_MATH: ExperimentMathSection = {
  summary:
    "Because Earth's mean radius R is 6,371,000 m, the vertical drop below a straight tangent line grows quadratically with horizontal distance x. Over small human scales, x² is tiny compared to 2R, making the curve virtually flat.",
  formulas: [
    {
      label: "Exact Tangent Drop (Numerically Stable)",
      latex:
        "h = R - \\sqrt{R^2 - x^2} = \\frac{x^2}{R + \\sqrt{R^2 - x^2}}",
      description:
        "Avoids floating-point cancellation when horizontal distance x is tiny compared to R.",
    },
    {
      label: "Small-Distance Approximation",
      latex: "h \\approx \\frac{x^2}{2R}",
      description: "Accurate to within 0.01% over hundreds of kilometers.",
    },
  ],
  variables: [
    { symbol: "R", meaning: "Mean spherical Earth radius", unit: "6,371,000 m" },
    { symbol: "x", meaning: "Horizontal distance along tangent", unit: "m" },
    { symbol: "h", meaning: "Surface drop below flat tangent", unit: "m" },
  ],
  assumptions: [
    "Models Earth as a smooth sphere with mean radius R = 6,371 km (actual Earth is slightly oblate by ~0.33%).",
    "Scenery landmarks (mountains, skyscrapers, houses, trees, cars) illustrate scale cues alongside exact mathematical curvature.",
  ],
  workedExample:
    "At x = 1,000 m (1 km), h ≈ 1000² / (2 × 6,371,000) ≈ 7.85 cm. Across a 5 m human-scale frame (x = 2.5 m), h ≈ 0.00049 mm.",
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

  const [logWidth, setLogWidth] = useState<number>(MIN_LOG);
  const [isPlaying, setIsPlaying] = useState(false);
  const [humanHeightM, setHumanHeightM] = useState(1.7);
  const [showTangent, setShowTangent] = useState(true);
  const [showCenter, setShowCenter] = useState(true);
  const [exaggerateCurvature, setExaggerateCurvature] = useState(false);

  const viewWidthM = Math.pow(10, clamp(logWidth, MIN_LOG, MAX_LOG));
  const effectiveRadiusM = exaggerateCurvature
    ? EARTH_MEAN_RADIUS_M / 50
    : EARTH_MEAN_RADIUS_M;

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setLogWidth((prev) => {
        const next = prev + dt * 0.52;
        if (next >= MAX_LOG) {
          setIsPlaying(false);
          return MAX_LOG;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setLogWidth(MIN_LOG);
    setHumanHeightM(1.7);
    setShowTangent(true);
    setShowCenter(true);
    setExaggerateCurvature(false);
  }, []);

  const zoomByFactor = (factor: number) => {
    setIsPlaying(false);
    setLogWidth((prev) => clamp(prev + Math.log10(factor), MIN_LOG, MAX_LOG));
  };

  // SVG Geometry (800 x 480)
  const svgW = 800;
  const svgH = 480;
  const cx = svgW / 2;
  const pxPerMeter = svgW / viewWidthM;
  const radiusPx = effectiveRadiusM * pxPerMeter;
  const isFullPlanetView = radiusPx <= 220;
  const surfaceY = isFullPlanetView ? svgH / 2 - radiusPx : 330;
  const centerY = surfaceY + radiusPx;

  const trueEdgeDropM = calculateTangentDrop(
    Math.min(viewWidthM / 2, EARTH_MEAN_RADIUS_M),
    EARTH_MEAN_RADIUS_M
  );
  const trueChordSagittaM = calculateChordSagitta(
    Math.min(viewWidthM, EARTH_MEAN_DIAMETER_M),
    EARTH_MEAN_RADIUS_M
  );

  const surfacePath = useMemo(() => {
    if (radiusPx <= 1600) return null;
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

  const scaleBarM = chooseNiceScaleBar(viewWidthM);
  const scaleBarPx = scaleBarM * pxPerMeter;

  // Real-scale landmarks (all heights in true meters)
  const mountainPx = 3200 * pxPerMeter;
  const towerPx = 180 * pxPerMeter;
  const housePx = 7.5 * pxPerMeter;
  const treePx = 11 * pxPerMeter;
  const carPx = 1.6 * pxPerMeter;
  const humanPx = humanHeightM * pxPerMeter;

  // Story message as the visitor zooms
  const storyMessage =
    viewWidthM > 6_000_000
      ? "Whoa — that's the entire curved planet!"
      : viewWidthM > 300_000
      ? "Look! You can already see Earth bending away!"
      : viewWidthM > 15_000
      ? "We're zoomed out to the size of a whole city."
      : viewWidthM > 180
      ? "Rising past houses and trees..."
      : viewWidthM > 20
      ? "Zooming out from the street..."
      : "Looks flat down here! Zoom out to see Earth's curve.";

  const discovered = viewWidthM >= 1_000_000;
  const isSpaceBg = viewWidthM > 1_200_000;

  return (
    <ExperimentShell
      experiment={experiment}
      math={EARTH_SCALE_MATH}
      liveMathResult={
        <p>
          Across {formatLengthSI(viewWidthM, 1)} wide (half-span x ={" "}
          {formatLengthSI(Math.min(viewWidthM / 2, EARTH_MEAN_RADIUS_M), 1)}),
          Earth drops by <strong>{formatLengthSI(trueEdgeDropM, 3)}</strong>{" "}
          (chord sagitta {formatLengthSI(trueChordSagittaM, 3)}; ratio Earth :
          human ={" "}
          {formatScientificRatio(EARTH_MEAN_DIAMETER_M / humanHeightM)}).
        </p>
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage={storyMessage}
        discovered={discovered}
        discoveryTitle={experiment.discoveryTitle}
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        darkCanvas={isSpaceBg}
        exaggerationNotice={
          exaggerateCurvature
            ? "Curvature exaggerated 50× for demonstration"
            : undefined
        }
        topOverlay={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display rounded-full bg-primary px-4 py-1 text-base sm:text-xl font-extrabold text-white shadow-sm">
              {formatLengthSI(viewWidthM, viewWidthM >= 1000 ? 0 : 1)} wide
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                isSpaceBg
                  ? "bg-white/15 text-white"
                  : "bg-surface/90 text-foreground border border-border"
              }`}
            >
              Curve drop: {formatLengthSI(trueEdgeDropM, 3)}
            </span>
          </div>
        }
        visualization={
          <div
            onWheel={(e) => {
              if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
              if (e.ctrlKey) {
                e.preventDefault();
                zoomByFactor(e.deltaY > 0 ? 1.25 : 0.8);
              }
            }}
            className={`relative flex h-full w-full items-center justify-center select-none ${
              isSpaceBg ? "bg-space" : "bg-[#EAF6FD]"
            }`}
          >
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-full w-full max-h-[500px]"
              role="img"
              aria-label={`Earth cross-section at ${formatLengthSI(viewWidthM)} visible width`}
            >
              {/* Atmosphere glow when planet is visible */}
              {radiusPx <= 1600 && (
                <circle
                  cx={cx}
                  cy={centerY}
                  r={radiusPx + Math.max(5, 110_000 * pxPerMeter)}
                  fill="#56B5E9"
                  fillOpacity={0.18}
                />
              )}

              {/* Planet / Curved Surface */}
              {radiusPx <= 1600 ? (
                <g>
                  <circle cx={cx} cy={centerY} r={radiusPx} fill="#56B5E9" />
                  <circle
                    cx={cx}
                    cy={centerY}
                    r={Math.max(1, radiusPx - 2)}
                    fill="none"
                    stroke="#65C995"
                    strokeWidth={Math.min(12, Math.max(3, radiusPx * 0.05))}
                  />
                </g>
              ) : (
                surfacePath && (
                  <g>
                    <path d={surfacePath} fill="#56B5E9" />
                    <path
                      d={surfacePath.replace(/ L 800 520 L 0 520 Z$/, "")}
                      fill="none"
                      stroke="#65C995"
                      strokeWidth={8}
                    />
                  </g>
                )
              )}

              {/* Earth Center */}
              {showCenter && radiusPx <= 1600 && (
                <g>
                  <line
                    x1={cx}
                    y1={surfaceY}
                    x2={cx}
                    y2={centerY}
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                  />
                  <circle cx={cx} cy={centerY} r={5} fill="#FFD166" />
                </g>
              )}

              {/* Local Flat Tangent Reference */}
              {showTangent && (
                <line
                  x1={0}
                  y1={surfaceY}
                  x2={svgW}
                  y2={surfaceY}
                  stroke="#FF9566"
                  strokeWidth={2}
                  strokeDasharray="7 5"
                />
              )}

              {/* Scaled Landmarks (Illustrative cues at real vertical heights) */}
              {mountainPx >= 4 && mountainPx <= 380 && (
                <g
                  transform={`translate(${cx - 190}, ${
                    surfaceY +
                    calculateTangentDrop(190 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                  opacity={0.85}
                >
                  <polygon
                    points={`${-mountainPx * 1.1},0 0,${-mountainPx} ${mountainPx * 1.1},0`}
                    fill="#749B85"
                  />
                  <polygon
                    points={`${-mountainPx * 0.35},${-mountainPx * 0.68} 0,${-mountainPx} ${mountainPx * 0.35},${-mountainPx * 0.68}`}
                    fill="#FFFFFF"
                  />
                </g>
              )}

              {towerPx >= 5 && towerPx <= 400 && (
                <g
                  transform={`translate(${cx - 125}, ${
                    surfaceY +
                    calculateTangentDrop(125 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                >
                  <rect
                    x={-Math.max(4, towerPx * 0.16)}
                    y={-towerPx}
                    width={Math.max(8, towerPx * 0.32)}
                    height={towerPx}
                    rx={2}
                    fill="#475569"
                  />
                </g>
              )}

              {housePx >= 6 && housePx <= 320 && (
                <g
                  transform={`translate(${cx + 125}, ${
                    surfaceY +
                    calculateTangentDrop(125 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                >
                  <rect
                    x={-housePx * 0.75}
                    y={-housePx * 0.65}
                    width={housePx * 1.5}
                    height={housePx * 0.65}
                    rx={2}
                    fill="#FFFFFF"
                    stroke="#64748B"
                    strokeWidth={1.5}
                  />
                  <polygon
                    points={`${-housePx * 0.9},${-housePx * 0.65} 0,${-housePx * 1.15} ${housePx * 0.9},${-housePx * 0.65}`}
                    fill="#FF9566"
                  />
                </g>
              )}

              {treePx >= 6 && treePx <= 360 && (
                <g
                  transform={`translate(${cx - 85}, ${
                    surfaceY +
                    calculateTangentDrop(85 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                >
                  <rect
                    x={-Math.max(2, treePx * 0.08)}
                    y={-treePx * 0.35}
                    width={Math.max(4, treePx * 0.16)}
                    height={treePx * 0.35}
                    fill="#8B5A2B"
                  />
                  <circle
                    cx={0}
                    cy={-treePx * 0.65}
                    r={treePx * 0.35}
                    fill="#4FB27E"
                  />
                </g>
              )}

              {carPx >= 4 && carPx <= 220 && (
                <g
                  transform={`translate(${cx + 68}, ${
                    surfaceY +
                    calculateTangentDrop(68 / pxPerMeter, effectiveRadiusM) *
                      pxPerMeter
                  })`}
                >
                  <rect
                    x={-carPx * 1.2}
                    y={-carPx * 0.85}
                    width={carPx * 2.4}
                    height={carPx * 0.65}
                    rx={carPx * 0.25}
                    fill="#4676F5"
                  />
                  <circle cx={-carPx * 0.65} cy={-carPx * 0.2} r={carPx * 0.22} fill="#202B3C" />
                  <circle cx={carPx * 0.65} cy={-carPx * 0.2} r={carPx * 0.22} fill="#202B3C" />
                </g>
              )}

              {/* Little Human Observer */}
              {humanPx >= 6 ? (
                <ObserverFigure
                  x={cx}
                  y={surfaceY}
                  height={Math.min(185, humanPx)}
                  color="#202B3C"
                />
              ) : (
                <circle
                  cx={cx}
                  cy={surfaceY}
                  r={6}
                  fill="#FFD166"
                  stroke="#202B3C"
                  strokeWidth={2}
                />
              )}

              {/* Bottom-left Scale Bar */}
              <g transform={`translate(24, ${svgH - 26})`}>
                <line
                  x1={0}
                  y1={0}
                  x2={scaleBarPx}
                  y2={0}
                  stroke={isSpaceBg ? "#FFFFFF" : "#202B3C"}
                  strokeWidth={2.5}
                />
                <line
                  x1={0}
                  y1={-6}
                  x2={0}
                  y2={6}
                  stroke={isSpaceBg ? "#FFFFFF" : "#202B3C"}
                  strokeWidth={2.5}
                />
                <line
                  x1={scaleBarPx}
                  y1={-6}
                  x2={scaleBarPx}
                  y2={6}
                  stroke={isSpaceBg ? "#FFFFFF" : "#202B3C"}
                  strokeWidth={2.5}
                />
                <text
                  x={0}
                  y={-10}
                  fill={isSpaceBg ? "#FFFFFF" : "#202B3C"}
                  fontSize="12"
                  fontWeight="700"
                >
                  {formatLengthSI(scaleBarM, 0)}
                </text>
              </g>
            </svg>

            {/* Floating Zoom +/- */}
            <div className="absolute right-4 bottom-4 flex items-center gap-2">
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
        primaryControls={
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span
                id="earth-scale-zoom-label"
                className="text-sm font-bold text-foreground"
              >
                Zoom into Earth
              </span>
              <span className="font-display text-lg font-extrabold text-primary">
                {formatLengthSI(viewWidthM, viewWidthM >= 1000 ? 0 : 1)}
              </span>
            </div>
            <Slider
              aria-labelledby="earth-scale-zoom-label"
              label="Zoom into Earth"
              accentColor={experiment.accentColor}
              min={MIN_LOG}
              max={MAX_LOG}
              step={0.01}
              value={[logWidth]}
              onValueChange={([v]) => {
                setIsPlaying(false);
                setLogWidth(v);
              }}
            />
            <div className="flex flex-wrap items-center gap-2">
              {SCALE_PRESETS.map((p) => {
                const active = Math.abs(Math.log10(p.widthM) - logWidth) < 0.25;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setLogWidth(Math.log10(p.widthM));
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? "bg-primary text-white"
                        : "bg-background text-foreground hover:bg-secondary-bg"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (viewWidthM >= MAX_VIEW_M - 10_000) {
                    setLogWidth(MIN_LOG);
                  }
                  setIsPlaying((p) => !p);
                }}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause zoom</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Auto zoom</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 text-xs font-semibold items-center">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Human height</span>
                <span>{humanHeightM.toFixed(2)} m</span>
              </div>
              <Slider
                label="Reference human height"
                min={1.0}
                max={2.2}
                step={0.05}
                value={[humanHeightM]}
                onValueChange={([v]) => setHumanHeightM(v)}
              />
            </div>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show flat tangent line</span>
              <Switch checked={showTangent} onCheckedChange={setShowTangent} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show Earth center</span>
              <Switch checked={showCenter} onCheckedChange={setShowCenter} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Exaggerate curve (50×)</span>
              <Switch
                checked={exaggerateCurvature}
                onCheckedChange={setExaggerateCurvature}
              />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
