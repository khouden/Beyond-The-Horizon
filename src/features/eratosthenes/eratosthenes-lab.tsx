"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { getLandGeoJson } from "@/lib/geography/world-data";
import { DEG_TO_RAD, EARTH_MEAN_RADIUS_M, clamp } from "@/lib/science/constants";
import {
  calculateSolarZenithAngleDeg,
  estimateCircumferenceEratosthenes,
} from "@/lib/science/geometry";
import { formatLengthSI } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type EratosthenesScenario = "historical" | "idealized" | "custom";
type SeasonPreset = "june-solstice" | "equinox" | "dec-solstice";

const SEASON_DECLINATION: Record<SeasonPreset, { label: string; deg: number }> = {
  "june-solstice": { label: "June Solstice (+23.4°)", deg: 23.44 },
  equinox: { label: "Equinox (0°)", deg: 0 },
  "dec-solstice": { label: "Dec Solstice (−23.4°)", deg: -23.44 },
};

export const ERATOSTHENES_MATH: ExperimentMathSection = {
  summary:
    "When sunlight rays arrive essentially parallel across Earth, any difference in vertical stick shadow angles at local solar noon directly measures the central angle between the two cities along a meridian.",
  formulas: [
    {
      label: "Solar Zenith Angle from Shadow",
      latex: "\\theta = \\arctan\\!\\left(\\frac{\\text{shadow length}}{\\text{stick height}}\\right)",
      description:
        "Signed zenith angle measured from local vertical toward the equator/sun.",
    },
    {
      label: "Central Angle & Circumference",
      latex: "\\Delta\\theta = |\\theta_1 - \\theta_2|, \\qquad C = \\frac{360^\\circ}{\\Delta\\theta} \\times D",
      description:
        "Scales the measured meridional distance D by the fraction of a full circle spanned by Δθ.",
    },
  ],
  variables: [
    { symbol: "θ₁, θ₂", meaning: "Local solar noon zenith angles", unit: "degrees" },
    { symbol: "Δθ", meaning: "Angular separation between sticks", unit: "degrees" },
    { symbol: "D", meaning: "Meridional surface distance", unit: "m or km" },
    { symbol: "C", meaning: "Estimated Earth circumference", unit: "km" },
  ],
  assumptions: [
    "Sunlight rays are treated as parallel because the Sun lies ~150 million km away.",
    "Historical Alexandria and Syene (Aswan) differ by ~3° of longitude; idealized mode aligns both sites on one meridian.",
    "Two shadow measurements alone can also be fitted by a nearby-Sun flat model; adding a third latitude tests linearity across Earth.",
  ],
  workedExample:
    "With D = 800 km and Δθ = 7.2°, a 1.00 m vertical stick in Alexandria casts a 0.1263 m shadow while Syene casts 0 m. Then C = 360° × 800 / 7.2° = 40,000 km (close to Earth's 40,008 km meridional circumference).",
};

export function EratosthenesLab() {
  const experiment = EXPERIMENT_BY_SLUG["eratosthenes"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [scenario, setScenario] = useState<EratosthenesScenario>("historical");
  const [season, setSeason] = useState<SeasonPreset>("june-solstice");

  // Idealized / historical params
  const [lat1Deg, setLat1Deg] = useState(31.2); // Alexandria
  const [lat2Deg, setLat2Deg] = useState(24.0); // ~Syene idealized
  const [stickHeightM, setStickHeightM] = useState(1.0);

  // Custom user measurement inputs
  const [customDistKm, setCustomDistKm] = useState(800);
  const [customStick1M, setCustomStick1M] = useState(1.0);
  const [customShadow1M, setCustomShadow1M] = useState(0.1263);
  const [customStick2M, setCustomStick2M] = useState(1.0);
  const [customShadow2M, setCustomShadow2M] = useState(0.0);

  const [showParallelRays, setShowParallelRays] = useState(true);
  const [showAngles, setShowAngles] = useState(true);
  const [revealCalculation, setRevealCalculation] = useState(true);
  const [showThirdPoint, setShowThirdPoint] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // Guided demo animation slowly sweeps Alexandria latitude separation
  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setScenario("idealized");
      setLat1Deg((prev) => {
        const next = prev + dt * 7;
        if (next >= 60) {
          setIsPlaying(false);
          return 60;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const applyScenarioPreset = (next: EratosthenesScenario) => {
    setIsPlaying(false);
    setScenario(next);
    if (next === "historical") {
      setSeason("june-solstice");
      setLat1Deg(31.2);
      setLat2Deg(24.0);
      setStickHeightM(1.0);
    } else if (next === "idealized") {
      setLat1Deg(42);
      setLat2Deg(10);
    }
  };

  const handleModeChange = (nextMode: LearningMode) => {
    setMode(nextMode);
    if (nextMode === "guided") {
      setIsPlaying(false);
      setScenario("historical");
      setSeason("june-solstice");
      setLat1Deg(31.2);
      setLat2Deg(24.0);
      setActiveStepIndex(0);
    }
  };

  const handleStepChange = (idx: number) => {
    setActiveStepIndex(idx);
    setShowParallelRays(true);
    setShowAngles(idx >= 2);
    setRevealCalculation(idx >= 3);
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setMode("explore");
    setActiveStepIndex(0);
    setScenario("historical");
    setSeason("june-solstice");
    setLat1Deg(31.2);
    setLat2Deg(24.0);
    setStickHeightM(1.0);
    setCustomDistKm(800);
    setCustomStick1M(1.0);
    setCustomShadow1M(0.1263);
    setCustomStick2M(1.0);
    setCustomShadow2M(0.0);
    setShowParallelRays(true);
    setShowAngles(true);
    setRevealCalculation(true);
    setShowThirdPoint(false);
    setShowAnnotations(true);
  }, []);

  // Derive angles & distance
  const sunDecDeg = SEASON_DECLINATION[season].deg;

  const computed = useMemo(() => {
    if (scenario === "custom") {
      const a1 = calculateSolarZenithAngleDeg(customShadow1M, customStick1M);
      const a2 = calculateSolarZenithAngleDeg(customShadow2M, customStick2M);
      const distM = Math.max(0, customDistKm) * 1000;
      const est = estimateCircumferenceEratosthenes(distM, a1, a2);
      return {
        angle1Deg: a1,
        angle2Deg: a2,
        shadow1M: customShadow1M,
        shadow2M: customShadow2M,
        distanceM: distM,
        deltaDeg: Math.abs(a1 - a2),
        circumferenceM: est?.circumferenceM ?? null,
        latA: 24 + Math.abs(a1 - a2),
        latB: 24,
      };
    }

    // Historical Alexandria->Syene ~7.2 deg / 800 km or exact spherical meridional arc
    const latA = scenario === "historical" ? 31.2 : lat1Deg;
    const latB = scenario === "historical" ? 24.0 : lat2Deg;
    const a1 = latA - sunDecDeg;
    const a2 = latB - sunDecDeg;
    const distM =
      scenario === "historical"
        ? 800_000
        : Math.abs(latA - latB) * DEG_TO_RAD * EARTH_MEAN_RADIUS_M;
    const shadow1 = stickHeightM * Math.tan(clamp(a1, -75, 75) * DEG_TO_RAD);
    const shadow2 = stickHeightM * Math.tan(clamp(a2, -75, 75) * DEG_TO_RAD);
    const est = estimateCircumferenceEratosthenes(distM, a1, a2);

    return {
      angle1Deg: a1,
      angle2Deg: a2,
      shadow1M: shadow1,
      shadow2M: shadow2,
      distanceM: distM,
      deltaDeg: Math.abs(a1 - a2),
      circumferenceM: est?.circumferenceM ?? null,
      latA,
      latB,
    };
  }, [
    scenario,
    customShadow1M,
    customStick1M,
    customShadow2M,
    customStick2M,
    customDistKm,
    lat1Deg,
    lat2Deg,
    sunDecDeg,
    stickHeightM,
  ]);

  // Eastern Nile mini-map with D3 Mercator
  const mapSvg = useMemo(() => {
    const w = 220;
    const h = 190;
    const proj = geoMercator()
      .center([31.5, 27.5])
      .scale(950)
      .translate([w / 2, h / 2]);
    const path = geoPath(proj);
    const land = getLandGeoJson();
    const alex = proj([29.9187, 31.2001]) ?? [90, 40];
    const aswan = proj([32.8998, 24.0889]) ?? [130, 150];
    return { w, h, landPath: path(land) ?? "", alex, aswan };
  }, []);

  // Cross-section SVG geometry (Sunlight coming horizontally from RIGHT -> LEFT for clean reading)
  const svgW = 760;
  const svgH = 440;
  const cx = 310;
  const cy = 225;
  const R = 148;

  // Map latitude relative to sunDecDeg so subsolar point sits facing +X right (angle = 0 deg)
  const rel1Rad = (computed.latA - sunDecDeg) * DEG_TO_RAD;
  const rel2Rad = (computed.latB - sunDecDeg) * DEG_TO_RAD;
  const rel3Rad = ((computed.latA + 18) - sunDecDeg) * DEG_TO_RAD;

  const p1 = { x: cx + R * Math.cos(rel1Rad), y: cy - R * Math.sin(rel1Rad) };
  const p2 = { x: cx + R * Math.cos(rel2Rad), y: cy - R * Math.sin(rel2Rad) };
  const p3 = { x: cx + R * Math.cos(rel3Rad), y: cy - R * Math.sin(rel3Rad) };

  const stickLen = 46;
  const tip1 = {
    x: cx + (R + stickLen) * Math.cos(rel1Rad),
    y: cy - (R + stickLen) * Math.sin(rel1Rad),
  };
  const tip2 = {
    x: cx + (R + stickLen) * Math.cos(rel2Rad),
    y: cy - (R + stickLen) * Math.sin(rel2Rad),
  };
  const tip3 = {
    x: cx + (R + stickLen) * Math.cos(rel3Rad),
    y: cy - (R + stickLen) * Math.sin(rel3Rad),
  };

  const measurements = [
    {
      label: "Location A Zenith θ₁",
      value: `${computed.angle1Deg.toFixed(2)}°`,
      note: `Shadow: ${Math.abs(computed.shadow1M).toFixed(3)} m`,
    },
    {
      label: "Location B Zenith θ₂",
      value: `${computed.angle2Deg.toFixed(2)}°`,
      note: `Shadow: ${Math.abs(computed.shadow2M).toFixed(3)} m`,
    },
    {
      label: "Angular Difference Δθ",
      value: `${computed.deltaDeg.toFixed(2)}°`,
      accent: "highlight" as const,
    },
    {
      label: "Meridional Distance D",
      value: formatLengthSI(computed.distanceM, 0),
    },
    {
      label: "Circumference Estimate",
      value:
        revealCalculation && computed.circumferenceM
          ? formatLengthSI(computed.circumferenceM, 0)
          : computed.deltaDeg < 0.01
          ? "Need Δθ > 0°"
          : "Hidden",
      accent: "primary" as const,
      note: "True meridional: 40,008 km",
    },
    {
      label: "Accuracy vs. 40,008 km",
      value:
        revealCalculation && computed.circumferenceM
          ? `${(100 - Math.abs(computed.circumferenceM / 1000 - 40_008) / 400.08).toFixed(2)}%`
          : "—",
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
      math={ERATOSTHENES_MATH}
      liveMathResult={
        computed.circumferenceM ? (
          <p className="font-mono text-xs sm:text-sm text-foreground">
            C = 360° × {(computed.distanceM / 1000).toFixed(0)} km /{" "}
            {computed.deltaDeg.toFixed(2)}° ={" "}
            <strong>{formatLengthSI(computed.circumferenceM, 0)}</strong>.
          </p>
        ) : (
          <p className="font-mono text-xs text-highlight">
            Angular separation Δθ is zero—separate the locations to estimate circumference.
          </p>
        )
      }
    >
      <ExperimentLaboratory
        instruction="Choose a historical, idealized, or custom measurement mode and compare shadow angles between two latitudes."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={handleStepChange}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          setScenario("idealized");
          setLat1Deg(24);
          setIsPlaying(true);
        }}
        onReset={handleReset}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((s) => !s)}
        measurements={measurements}
        measurementColumns={3}
        exaggerationNotice="Stick heights are exaggerated on the planetary cross-section so shadow angles are legible."
        legend={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-sunlight" /> Parallel sunlight rays
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-highlight" /> Central angle Δθ & shadow
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Observation sticks
            </span>
          </div>
        }
        visualization={
          <div className="relative flex h-full w-full flex-col lg:flex-row items-center justify-center bg-space p-2">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-full w-full max-h-[490px]"
              role="img"
              aria-label="Eratosthenes planetary cross-section showing parallel sunlight rays, two observation sticks, and Earth's central angle"
            >
              {/* Parallel Sunlight Rays arriving from right (+X) */}
              {showParallelRays &&
                [-170, -120, -70, -20, 30, 80, 130].map((dy) => (
                  <g key={dy}>
                    <line
                      x1={svgW - 24}
                      y1={cy + dy}
                      x2={cx + 20}
                      y2={cy + dy}
                      stroke="#E9B949"
                      strokeWidth={1.35}
                      strokeOpacity={0.65}
                    />
                    <polygon
                      points={`${cx + 26},${cy + dy} ${cx + 34},${cy + dy - 3.5} ${cx + 34},${cy + dy + 3.5}`}
                      fill="#E9B949"
                      fillOpacity={0.7}
                    />
                  </g>
                ))}

              {/* Earth Cross-Section */}
              <circle cx={cx} cy={cy} r={R} fill="#2866AD" />
              <circle
                cx={cx}
                cy={cy}
                r={R - 4}
                fill="none"
                stroke="#74A68C"
                strokeWidth={7}
              />
              {/* Night hemisphere shading on left side */}
              <path
                d={`M ${cx} ${cy - R} A ${R} ${R} 0 0 0 ${cx} ${cy + R} Z`}
                fill="#09131F"
                fillOpacity={0.55}
              />

              {/* Radii to Earth's Center */}
              <line
                x1={cx}
                y1={cy}
                x2={p1.x}
                y2={p1.y}
                stroke="rgba(255,255,255,0.65)"
                strokeWidth={1.4}
                strokeDasharray="4 3"
              />
              <line
                x1={cx}
                y1={cy}
                x2={p2.x}
                y2={p2.y}
                stroke="rgba(255,255,255,0.65)"
                strokeWidth={1.4}
                strokeDasharray="4 3"
              />
              <circle cx={cx} cy={cy} r={4} fill="#E9B949" />

              {/* Central Angle Arc */}
              {showAngles && (
                <AngleMarker
                  cx={cx}
                  cy={cy}
                  radius={42}
                  startAngleDeg={-(computed.latA - sunDecDeg)}
                  endAngleDeg={-(computed.latB - sunDecDeg)}
                  color="#D97745"
                  label={`Δθ = ${computed.deltaDeg.toFixed(1)}°`}
                  labelRadiusOffset={28}
                />
              )}

              {/* Observation Stick 1 (Alexandria / Location A) */}
              <line
                x1={p1.x}
                y1={p1.y}
                x2={tip1.x}
                y2={tip1.y}
                stroke="#FFFFFF"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={p1.x} cy={p1.y} r={4} fill="#245BDB" />
              {/* Sunlight ray grazing tip 1 */}
              {showParallelRays && (
                <line
                  x1={svgW - 24}
                  y1={tip1.y}
                  x2={tip1.x - 28}
                  y2={tip1.y}
                  stroke="#E9B949"
                  strokeWidth={2}
                />
              )}

              {/* Observation Stick 2 (Syene / Location B) */}
              <line
                x1={p2.x}
                y1={p2.y}
                x2={tip2.x}
                y2={tip2.y}
                stroke="#FFFFFF"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={p2.x} cy={p2.y} r={4} fill="#74A68C" />
              {showParallelRays && (
                <line
                  x1={svgW - 24}
                  y1={tip2.y}
                  x2={tip2.x - 24}
                  y2={tip2.y}
                  stroke="#E9B949"
                  strokeWidth={2}
                />
              )}

              {/* Optional 3rd Location */}
              {showThirdPoint && (
                <g>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={p3.x}
                    y2={p3.y}
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={p3.x}
                    y1={p3.y}
                    x2={tip3.x}
                    y2={tip3.y}
                    stroke="#E9B949"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                  {showAnnotations && (
                    <text
                      x={tip3.x + 8}
                      y={tip3.y - 4}
                      fill="#E9B949"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      Point C (+18° N)
                    </text>
                  )}
                </g>
              )}

              {/* Labels */}
              {showAnnotations && (
                <>
                  <text
                    x={tip1.x + 8}
                    y={tip1.y - 4}
                    fill="#FFFFFF"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    {scenario === "historical" ? "Alexandria" : "Location A"} (θ₁={computed.angle1Deg.toFixed(1)}°)
                  </text>
                  <text
                    x={tip2.x + 8}
                    y={tip2.y + 12}
                    fill="#FFFFFF"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    {scenario === "historical" ? "Syene (Aswan)" : "Location B"} (θ₂={computed.angle2Deg.toFixed(1)}°)
                  </text>
                  <text
                    x={svgW - 28}
                    y={32}
                    textAnchor="end"
                    fill="#E9B949"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    Parallel Sunlight (Sun ~150M km right →)
                  </text>
                </>
              )}
            </svg>

            {/* Nile / Geographical Reference Map Inset */}
            <div className="m-2 w-full max-w-[230px] shrink-0 rounded border border-white/15 bg-[#0E1C2E] p-2.5 text-white">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/70 mb-1.5">
                Egypt Reference Map
              </p>
              <svg
                viewBox={`0 0 ${mapSvg.w} ${mapSvg.h}`}
                className="w-full h-auto rounded bg-[#142B47]"
                role="img"
                aria-label="Map of Egypt showing Alexandria and Aswan (Syene)"
              >
                <path
                  d={mapSvg.landPath}
                  fill="#74A68C"
                  fillOpacity={0.85}
                  stroke="#55856B"
                  strokeWidth={0.75}
                />
                <line
                  x1={mapSvg.alex[0]}
                  y1={mapSvg.alex[1]}
                  x2={mapSvg.aswan[0]}
                  y2={mapSvg.aswan[1]}
                  stroke="#D97745"
                  strokeWidth={1.6}
                  strokeDasharray="3 3"
                />
                <circle cx={mapSvg.alex[0]} cy={mapSvg.alex[1]} r={4} fill="#245BDB" stroke="#FFF" strokeWidth={1} />
                <text x={mapSvg.alex[0] + 6} y={mapSvg.alex[1] + 3} fill="#FFF" fontSize="9" fontFamily="var(--font-mono)">
                  Alexandria
                </text>
                <circle cx={mapSvg.aswan[0]} cy={mapSvg.aswan[1]} r={4} fill="#E9B949" stroke="#09131F" strokeWidth={1} />
                <text x={mapSvg.aswan[0] - 48} y={mapSvg.aswan[1] + 12} fill="#FFF" fontSize="9" fontFamily="var(--font-mono)">
                  Aswan (Syene)
                </text>
              </svg>
              <p className="mt-1.5 text-[10px] leading-snug text-white/70">
                Alexandria (29.9° E) and Aswan (32.9° E) sit ~3° apart in longitude, not on an exact meridian.
              </p>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground">Mode</p>
              <Tabs
                value={scenario}
                onValueChange={(val) =>
                  applyScenarioPreset(val as EratosthenesScenario)
                }
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="historical">Historical</TabsTrigger>
                  <TabsTrigger value="idealized">Idealized</TabsTrigger>
                  <TabsTrigger value="custom">Your Data</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {scenario !== "custom" ? (
              <>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-foreground">Season</p>
                  <div className="grid grid-cols-1 gap-1">
                    {(Object.keys(SEASON_DECLINATION) as SeasonPreset[]).map(
                      (key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSeason(key)}
                          className={`rounded border px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                            season === key
                              ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                              : "border-border bg-background text-foreground"
                          }`}
                        >
                          {SEASON_DECLINATION[key].label}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {scenario === "idealized" && (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="erat-lat1">Location A Latitude</label>
                        <span className="font-mono text-muted">
                          {lat1Deg.toFixed(1)}°
                        </span>
                      </div>
                      <Slider
                        id="erat-lat1"
                        label="Location A latitude"
                        min={-60}
                        max={75}
                        step={0.5}
                        value={[lat1Deg]}
                        onValueChange={([v]) => setLat1Deg(v)}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="erat-lat2">Location B Latitude</label>
                        <span className="font-mono text-muted">
                          {lat2Deg.toFixed(1)}°
                        </span>
                      </div>
                      <Slider
                        id="erat-lat2"
                        label="Location B latitude"
                        min={-60}
                        max={75}
                        step={0.5}
                        value={[lat2Deg]}
                        onValueChange={([v]) => setLat2Deg(v)}
                      />
                    </div>
                  </>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="erat-stick">Stick Height</label>
                    <span className="font-mono text-muted">
                      {stickHeightM.toFixed(2)} m
                    </span>
                  </div>
                  <Slider
                    id="erat-stick"
                    label="Stick height"
                    min={0.5}
                    max={3.0}
                    step={0.1}
                    value={[stickHeightM]}
                    onValueChange={([v]) => setStickHeightM(v)}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-medium">Meridional Distance (km)</span>
                  <input
                    type="number"
                    min={10}
                    max={20000}
                    value={customDistKm}
                    onChange={(e) =>
                      setCustomDistKm(Math.max(1, Number(e.target.value) || 0))
                    }
                    className="w-full rounded border border-border bg-background px-2.5 py-1.5 font-mono"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span>Stick 1 (m)</span>
                    <input
                      type="number"
                      min={0.1}
                      max={10}
                      step={0.1}
                      value={customStick1M}
                      onChange={(e) =>
                        setCustomStick1M(Math.max(0.1, Number(e.target.value) || 1))
                      }
                      className="w-full rounded border border-border bg-background px-2 py-1.5 font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span>Shadow 1 (m)</span>
                    <input
                      type="number"
                      min={-10}
                      max={10}
                      step={0.01}
                      value={customShadow1M}
                      onChange={(e) =>
                        setCustomShadow1M(Number(e.target.value) || 0)
                      }
                      className="w-full rounded border border-border bg-background px-2 py-1.5 font-mono"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span>Stick 2 (m)</span>
                    <input
                      type="number"
                      min={0.1}
                      max={10}
                      step={0.1}
                      value={customStick2M}
                      onChange={(e) =>
                        setCustomStick2M(Math.max(0.1, Number(e.target.value) || 1))
                      }
                      className="w-full rounded border border-border bg-background px-2 py-1.5 font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span>Shadow 2 (m)</span>
                    <input
                      type="number"
                      min={-10}
                      max={10}
                      step={0.01}
                      value={customShadow2M}
                      onChange={(e) =>
                        setCustomShadow2M(Number(e.target.value) || 0)
                      }
                      className="w-full rounded border border-border bg-background px-2 py-1.5 font-mono"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="space-y-3 border-t border-border pt-4 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show parallel rays</span>
                <Switch
                  checked={showParallelRays}
                  onCheckedChange={setShowParallelRays}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show central angle</span>
                <Switch checked={showAngles} onCheckedChange={setShowAngles} />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Reveal circumference</span>
                <Switch
                  checked={revealCalculation}
                  onCheckedChange={setRevealCalculation}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="flex items-center gap-1">
                  Add 3rd test point
                  <ScienceTooltip
                    term="Three-location test"
                    explanation="Two shadows can be matched by a nearby Sun over a flat plane (~6,300 km high); adding a 3rd latitude tests whether θ grows linearly with distance."
                  />
                </span>
                <Switch
                  checked={showThirdPoint}
                  onCheckedChange={setShowThirdPoint}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
