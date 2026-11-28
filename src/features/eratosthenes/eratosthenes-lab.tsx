"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
import { AngleMarker } from "@/components/graphics/angle-marker";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { DEG_TO_RAD, EARTH_MEAN_RADIUS_M } from "@/lib/science/constants";
import {
  calculateSolarZenithAngleDeg,
  estimateCircumferenceEratosthenes,
} from "@/lib/science/geometry";
import { formatLengthSI } from "@/lib/science/units";

type ModeType = "interactive" | "custom";
type SeasonKey = "june-solstice" | "equinox";

export const ERATOSTHENES_MATH: ExperimentMathSection = {
  summary:
    "Because sunlight arrives essentially parallel across Earth, any difference in vertical stick shadow angles at noon directly measures the central angle between the two cities.",
  formulas: [
    {
      label: "Shadow Angle",
      latex: "\\theta = \\arctan\\!\\left(\\frac{\\text{shadow}}{\\text{stick height}}\\right)",
      description: "Angle of incoming noon sunlight away from straight overhead.",
    },
    {
      label: "Planet Circumference",
      latex: "C = \\frac{360^\\circ}{|\\theta_1 - \\theta_2|} \\times D",
      description:
        "Scales the north–south distance D up to a full 360° circle.",
    },
  ],
  variables: [
    { symbol: "θ₁, θ₂", meaning: "Noon shadow angles", unit: "degrees" },
    { symbol: "D", meaning: "Distance along meridian", unit: "km" },
    { symbol: "C", meaning: "Estimated circumference", unit: "km" },
  ],
  assumptions: [
    "Historical Alexandria and Aswan (Syene) are ~3° apart in longitude; idealized mode places both on one meridian.",
    "Two sticks alone can also fit a nearby Sun over a flat surface—toggle a 3rd stick in More Options to test both models!",
  ],
  workedExample:
    "With D = 800 km and Δθ = 7.2°, C = 360° × 800 / 7.2° = 40,000 km.",
};

export function EratosthenesLab() {
  const experiment = EXPERIMENT_BY_SLUG["eratosthenes"];

  const [modeType, setModeType] = useState<ModeType>("interactive");
  const [season, setSeason] = useState<SeasonKey>("june-solstice");
  const [lat1Deg, setLat1Deg] = useState(31.2); // Alexandria
  const [lat2Deg, setLat2Deg] = useState(24.0); // ~Syene
  const [showThirdPoint, setShowThirdPoint] = useState(false);

  // Custom measurement inputs
  const [customDistKm, setCustomDistKm] = useState(800);
  const [customStick1M, setCustomStick1M] = useState(1.0);
  const [customShadow1M, setCustomShadow1M] = useState(0.1263);
  const [customStick2M, setCustomStick2M] = useState(1.0);
  const [customShadow2M, setCustomShadow2M] = useState(0.0);

  const handleReset = useCallback(() => {
    setModeType("interactive");
    setSeason("june-solstice");
    setLat1Deg(31.2);
    setLat2Deg(24.0);
    setShowThirdPoint(false);
    setCustomDistKm(800);
    setCustomStick1M(1.0);
    setCustomShadow1M(0.1263);
    setCustomStick2M(1.0);
    setCustomShadow2M(0.0);
  }, []);

  const sunDecDeg = season === "june-solstice" ? 23.44 : 0;

  const computed = useMemo(() => {
    if (modeType === "custom") {
      const a1 = calculateSolarZenithAngleDeg(customShadow1M, customStick1M);
      const a2 = calculateSolarZenithAngleDeg(customShadow2M, customStick2M);
      const distM = Math.max(0, customDistKm) * 1000;
      const est = estimateCircumferenceEratosthenes(distM, a1, a2);
      return {
        a1,
        a2,
        distM,
        deltaDeg: Math.abs(a1 - a2),
        circumferenceM: est?.circumferenceM ?? null,
        latA: 24 + Math.abs(a1 - a2),
        latB: 24,
      };
    }

    const a1 = lat1Deg - sunDecDeg;
    const a2 = lat2Deg - sunDecDeg;
    const distM =
      Math.abs(lat1Deg - 31.2) < 0.05 && Math.abs(lat2Deg - 24.0) < 0.05
        ? 800_000
        : Math.abs(lat1Deg - lat2Deg) * DEG_TO_RAD * EARTH_MEAN_RADIUS_M;
    const est = estimateCircumferenceEratosthenes(distM, a1, a2);
    return {
      a1,
      a2,
      distM,
      deltaDeg: Math.abs(a1 - a2),
      circumferenceM: est?.circumferenceM ?? null,
      latA: lat1Deg,
      latB: lat2Deg,
    };
  }, [
    modeType,
    customShadow1M,
    customStick1M,
    customShadow2M,
    customStick2M,
    customDistKm,
    lat1Deg,
    lat2Deg,
    sunDecDeg,
  ]);

  // SVG Cross-section
  const svgW = 740;
  const svgH = 420;
  const cx = 290;
  const cy = 215;
  const R = 138;

  const rel1Rad = (computed.latA - sunDecDeg) * DEG_TO_RAD;
  const rel2Rad = (computed.latB - sunDecDeg) * DEG_TO_RAD;
  const rel3Rad = (computed.latA + 18 - sunDecDeg) * DEG_TO_RAD;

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

  const discovered =
    computed.circumferenceM !== null && computed.deltaDeg >= 5;

  const hintMessage =
    computed.deltaDeg < 0.05
      ? "Both sticks are at the same angle—move Stick A farther north!"
      : computed.deltaDeg < 5
      ? "Nice! Keep moving the sticks apart to get a sharper planet measurement."
      : "Two sticks. One clever calculation!";

  return (
    <ExperimentShell
      experiment={experiment}
      math={ERATOSTHENES_MATH}
      liveMathResult={
        computed.circumferenceM ? (
          <p>
            C = 360° × {(computed.distM / 1000).toFixed(0)} km ÷{" "}
            {computed.deltaDeg.toFixed(2)}° ={" "}
            <strong>{formatLengthSI(computed.circumferenceM, 0)}</strong>.
          </p>
        ) : (
          <p>Need Δθ &gt; 0° — separate the sticks to measure circumference.</p>
        )
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage={hintMessage}
        discovered={discovered}
        discoveryTitle={
          computed.circumferenceM
            ? `${formatLengthSI(computed.circumferenceM, 0)}!`
            : experiment.discoveryTitle
        }
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        darkCanvas
        exaggerationNotice="Sticks exaggerated so shadow angles are easy to see"
        topOverlay={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display rounded-full bg-[#FFD166] px-4 py-1 text-base sm:text-xl font-extrabold text-foreground shadow-sm">
              {computed.circumferenceM
                ? `${formatLengthSI(computed.circumferenceM, 0)} around!`
                : "Need Δθ > 0°"}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
              Angle gap: {computed.deltaDeg.toFixed(1)}°
            </span>
          </div>
        }
        visualization={
          <div className="flex h-full w-full items-center justify-center bg-space p-2">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-full max-h-[460px]"
              role="img"
              aria-label="Sunbeams hitting two sticks on Earth at different angles"
            >
              {/* Parallel Sunlight Rays */}
              {[-150, -90, -30, 30, 90, 150].map((dy) => (
                <g key={dy}>
                  <line
                    x1={svgW - 24}
                    y1={cy + dy}
                    x2={cx + 30}
                    y2={cy + dy}
                    stroke="#FFD166"
                    strokeWidth={2}
                    strokeOpacity={0.55}
                  />
                  <polygon
                    points={`${cx + 36},${cy + dy} ${cx + 46},${cy + dy - 4} ${cx + 46},${cy + dy + 4}`}
                    fill="#FFD166"
                    fillOpacity={0.65}
                  />
                </g>
              ))}

              {/* Earth */}
              <circle cx={cx} cy={cy} r={R} fill="#56B5E9" />
              <circle
                cx={cx}
                cy={cy}
                r={R - 4}
                fill="none"
                stroke="#65C995"
                strokeWidth={8}
              />
              <path
                d={`M ${cx} ${cy - R} A ${R} ${R} 0 0 0 ${cx} ${cy + R} Z`}
                fill="#0F1C2E"
                fillOpacity={0.55}
              />

              {/* Radii & Central Angle */}
              <line
                x1={cx}
                y1={cy}
                x2={p1.x}
                y2={p1.y}
                stroke="rgba(255,255,255,0.65)"
                strokeDasharray="4 4"
              />
              <line
                x1={cx}
                y1={cy}
                x2={p2.x}
                y2={p2.y}
                stroke="rgba(255,255,255,0.65)"
                strokeDasharray="4 4"
              />
              <circle cx={cx} cy={cy} r={5} fill="#FFD166" />

              <AngleMarker
                cx={cx}
                cy={cy}
                radius={42}
                startAngleDeg={-(computed.latA - sunDecDeg)}
                endAngleDeg={-(computed.latB - sunDecDeg)}
                color="#FF9566"
                label={`${computed.deltaDeg.toFixed(1)}°`}
                labelRadiusOffset={36}
              />

              {/* Stick A */}
              <line
                x1={p1.x}
                y1={p1.y}
                x2={tip1.x}
                y2={tip1.y}
                stroke="#FFFFFF"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <circle cx={p1.x} cy={p1.y} r={5} fill="#4676F5" />
              <line
                x1={svgW - 24}
                y1={tip1.y}
                x2={tip1.x - 24}
                y2={tip1.y}
                stroke="#FFD166"
                strokeWidth={2.5}
              />
              <text
                x={tip1.x + 10}
                y={tip1.y - 6}
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="700"
              >
                Stick A ({computed.a1.toFixed(1)}° shadow)
              </text>

              {/* Stick B */}
              <line
                x1={p2.x}
                y1={p2.y}
                x2={tip2.x}
                y2={tip2.y}
                stroke="#FFFFFF"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <circle cx={p2.x} cy={p2.y} r={5} fill="#65C995" />
              <line
                x1={svgW - 24}
                y1={tip2.y}
                x2={tip2.x - 20}
                y2={tip2.y}
                stroke="#FFD166"
                strokeWidth={2.5}
              />
              <text
                x={tip2.x + 10}
                y={tip2.y + 14}
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="700"
              >
                Stick B ({computed.a2.toFixed(1)}° shadow)
              </text>

              {showThirdPoint && (
                <g>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={p3.x}
                    y2={p3.y}
                    stroke="rgba(255,255,255,0.4)"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={p3.x}
                    y1={p3.y}
                    x2={tip3.x}
                    y2={tip3.y}
                    stroke="#FFD166"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                  <text
                    x={tip3.x + 10}
                    y={tip3.y}
                    fill="#FFD166"
                    fontSize="11"
                    fontWeight="700"
                  >
                    Stick C (+18°)
                  </text>
                </g>
              )}

              <text
                x={svgW - 24}
                y={28}
                textAnchor="end"
                fill="#FFD166"
                fontSize="12"
                fontWeight="700"
              >
                ← Sunlight from Sun
              </text>
            </svg>
          </div>
        }
        primaryControls={
          modeType === "interactive" ? (
            <div className="space-y-3">
              <div className="flex justify-between text-sm font-bold">
                <span id="erat-lat1-label">Move Stick A North or South</span>
                <span className="text-primary">
                  {formatLengthSI(computed.distM, 0)} apart
                </span>
              </div>
              <Slider
                aria-labelledby="erat-lat1-label"
                label="Stick A latitude"
                accentColor={experiment.accentColor}
                min={-30}
                max={75}
                step={0.5}
                value={[lat1Deg]}
                onValueChange={([v]) => setLat1Deg(v)}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLat1Deg(31.2);
                    setLat2Deg(24.0);
                    setSeason("june-solstice");
                  }}
                  className="rounded-full bg-background px-3.5 py-1.5 text-xs font-bold hover:bg-secondary-bg cursor-pointer"
                >
                  Alexandria &amp; Aswan (800 km)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLat1Deg(55);
                    setLat2Deg(24);
                  }}
                  className="rounded-full bg-background px-3.5 py-1.5 text-xs font-bold hover:bg-secondary-bg cursor-pointer"
                >
                  Wide gap (3,450 km)
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-bold">
              <label htmlFor="erat-custom-dist" className="space-y-1">
                <span>Distance (km)</span>
                <input
                  id="erat-custom-dist"
                  name="customDistKm"
                  type="number"
                  min={10}
                  max={20000}
                  value={customDistKm}
                  onChange={(e) =>
                    setCustomDistKm(Math.max(1, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl border border-border bg-background px-2.5 py-2"
                />
              </label>
              <label htmlFor="erat-custom-stick1" className="space-y-1">
                <span>Stick 1 (m)</span>
                <input
                  id="erat-custom-stick1"
                  name="customStick1M"
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={customStick1M}
                  onChange={(e) =>
                    setCustomStick1M(Math.max(0.1, Number(e.target.value) || 1))
                  }
                  className="w-full rounded-xl border border-border bg-background px-2.5 py-2"
                />
              </label>
              <label htmlFor="erat-custom-shadow1" className="space-y-1">
                <span>Shadow 1 (m)</span>
                <input
                  id="erat-custom-shadow1"
                  name="customShadow1M"
                  type="number"
                  step={0.01}
                  value={customShadow1M}
                  onChange={(e) =>
                    setCustomShadow1M(Number(e.target.value) || 0)
                  }
                  className="w-full rounded-xl border border-border bg-background px-2.5 py-2"
                />
              </label>
              <label htmlFor="erat-custom-stick2" className="space-y-1">
                <span>Stick 2 (m)</span>
                <input
                  id="erat-custom-stick2"
                  name="customStick2M"
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={customStick2M}
                  onChange={(e) =>
                    setCustomStick2M(Math.max(0.1, Number(e.target.value) || 1))
                  }
                  className="w-full rounded-xl border border-border bg-background px-2.5 py-2"
                />
              </label>
              <label htmlFor="erat-custom-shadow2" className="space-y-1">
                <span>Shadow 2 (m)</span>
                <input
                  id="erat-custom-shadow2"
                  name="customShadow2M"
                  type="number"
                  step={0.01}
                  value={customShadow2M}
                  onChange={(e) =>
                    setCustomShadow2M(Number(e.target.value) || 0)
                  }
                  className="w-full rounded-xl border border-border bg-background px-2.5 py-2"
                />
              </label>
            </div>
          )
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 text-xs font-semibold items-center">
            <Tabs
              value={modeType}
              onValueChange={(v) => setModeType(v as ModeType)}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="interactive">Interactive</TabsTrigger>
                <TabsTrigger value="custom">Your Data</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSeason("june-solstice")}
                className={`rounded-full px-3 py-1.5 cursor-pointer ${
                  season === "june-solstice"
                    ? "bg-primary text-white"
                    : "bg-background text-foreground"
                }`}
              >
                June Solstice
              </button>
              <button
                type="button"
                onClick={() => setSeason("equinox")}
                className={`rounded-full px-3 py-1.5 cursor-pointer ${
                  season === "equinox"
                    ? "bg-primary text-white"
                    : "bg-background text-foreground"
                }`}
              >
                Equinox
              </button>
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <span>Add 3rd test stick</span>
              <Switch
                checked={showThirdPoint}
                onCheckedChange={setShowThirdPoint}
              />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
