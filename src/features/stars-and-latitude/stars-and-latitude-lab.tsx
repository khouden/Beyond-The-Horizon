"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";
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
import { CONSTELLATIONS, STARS } from "@/data/stars";
import { DEG_TO_RAD } from "@/lib/science/constants";
import {
  calculateCelestialPoleAltitudes,
  calculateStellarAltAz,
} from "@/lib/science/astronomy";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const STARS_LATITUDE_MATH: ExperimentMathSection = {
  summary:
    "Standing at different latitudes on a round Earth tilts your local ground plane relative to Earth's spinning axis—changing which stars stay above the horizon.",
  formulas: [
    {
      label: "Celestial Pole Height",
      latex: "h_{\\text{NCP}} = \\varphi \\; (\\text{North}), \\qquad h_{\\text{SCP}} = |\\varphi| \\; (\\text{South})",
      description: "Your latitude equals the height of the celestial pole.",
    },
    {
      label: "Star Altitude",
      latex: "\\sin(h) = \\sin(\\varphi)\\sin(\\delta) + \\cos(\\varphi)\\cos(\\delta)\\cos(H)",
      description: "Finds any star's height h above your horizon.",
    },
  ],
  variables: [
    { symbol: "φ", meaning: "Your latitude", unit: "−90° to +90°" },
    { symbol: "δ", meaning: "Star declination", unit: "degrees" },
    { symbol: "h", meaning: "Height above horizon", unit: "degrees" },
  ],
  assumptions: [
    "Polaris sits at +89.26° (0.74° from the exact North Celestial Pole).",
    "Uses real J2000 star coordinates for the Big Dipper, Cassiopeia, Orion, and Southern Cross (Crux).",
  ],
  workedExample:
    "At 45° N, the North Celestial Pole sits 45° above the northern horizon. At 33.9° S (Sydney), Polaris is hidden below the horizon and Crux circles high overhead.",
};

const LATITUDE_PRESETS = [
  { label: "North Pole (+90°)", lat: 90 },
  { label: "London (+51.5°)", lat: 51.5 },
  { label: "Agadir (+30.4°)", lat: 30.4 },
  { label: "Equator (0°)", lat: 0 },
  { label: "Sydney (−33.9°)", lat: -33.9 },
  { label: "South Pole (−90°)", lat: -90 },
];

export function StarsAndLatitudeLab() {
  const experiment = EXPERIMENT_BY_SLUG["stars-and-latitude"];
  const reducedMotion = useReducedMotion();

  const [latitudeDeg, setLatitudeDeg] = useState(30.4);
  const [siderealHours, setSiderealHours] = useState(21.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showStarTrails, setShowStarTrails] = useState(true);
  const [showConstellations, setShowConstellations] = useState(true);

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

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setLatitudeDeg(30.4);
    setSiderealHours(21.0);
    setShowStarTrails(true);
    setShowConstellations(true);
  }, []);

  const poleInfo = calculateCelestialPoleAltitudes(latitudeDeg);
  const polarisAltAz = calculateStellarAltAz(
    latitudeDeg,
    89.2641,
    (siderealHours - 2.5303) * 15
  );

  const skyRadius = 148;
  const skyCx = 185;
  const skyCy = 185;

  const projectAltAz = useCallback((altDeg: number, azDeg: number) => {
    const r = ((90 - altDeg) / 90) * skyRadius;
    const azRad = azDeg * DEG_TO_RAD;
    return {
      x: skyCx - r * Math.sin(azRad),
      y: skyCy - r * Math.cos(azRad),
    };
  }, []);

  const starPositions = useMemo(() => {
    const map: Record<string, { x: number; y: number; visible: boolean }> = {};
    for (const star of STARS) {
      const ha = (siderealHours - star.raHours) * 15;
      const res = calculateStellarAltAz(latitudeDeg, star.decDeg, ha);
      const pt = projectAltAz(res.altitudeDeg, res.azimuthDeg);
      map[star.id] = { x: pt.x, y: pt.y, visible: res.isVisible };
    }
    return map;
  }, [latitudeDeg, siderealHours, projectAltAz]);

  const trailPaths = useMemo(() => {
    if (!showStarTrails) return [];
    const trailStars = STARS.filter((s) =>
      ["dubhe", "caph", "vega", "betelgeuse", "acrux", "sirius"].includes(s.id)
    );
    return trailStars.map((star) => {
      const segs: string[] = [];
      let down = false;
      for (let i = 0; i <= 48; i++) {
        const res = calculateStellarAltAz(latitudeDeg, star.decDeg, (i / 48) * 360);
        if (res.isVisible) {
          const pt = projectAltAz(res.altitudeDeg, res.azimuthDeg);
          segs.push(`${down ? "L" : "M"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
          down = true;
        } else {
          down = false;
        }
      }
      return { id: star.id, d: segs.join(" ") };
    });
  }, [showStarTrails, latitudeDeg, projectAltAz]);

  // Earth cross-section left
  const earthCx = 175;
  const earthCy = 185;
  const earthR = 88;
  const latRad = latitudeDeg * DEG_TO_RAD;
  const obsX = earthCx + earthR * Math.cos(latRad);
  const obsY = earthCy - earthR * Math.sin(latRad);
  const tx = -Math.sin(latRad);
  const ty = -Math.cos(latRad);

  const hintMessage =
    latitudeDeg > 10
      ? `Polaris is ${polarisAltAz.altitudeDeg.toFixed(0)}° high! Try sliding south below 0°!`
      : latitudeDeg >= -10
      ? "At the Equator, you can peek at both northern and southern stars!"
      : "Polaris vanished below the horizon—say hello to the Southern Cross!";

  const discovered = latitudeDeg <= -15;

  return (
    <ExperimentShell
      experiment={experiment}
      math={STARS_LATITUDE_MATH}
      liveMathResult={
        <p>
          At {Math.abs(latitudeDeg).toFixed(1)}°{" "}
          {latitudeDeg >= 0 ? "N" : "S"}, the{" "}
          {latitudeDeg >= 0 ? "North" : "South"} Celestial Pole sits{" "}
          <strong>{Math.abs(latitudeDeg).toFixed(1)}°</strong> above the
          horizon.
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
        darkCanvas
        topOverlay={
          <span className="font-display rounded-full bg-primary px-4 py-1 text-sm sm:text-base font-extrabold text-white shadow-sm">
            {Math.abs(latitudeDeg).toFixed(1)}° {latitudeDeg >= 0 ? "North" : "South"}
          </span>
        }
        visualization={
          <div className="grid h-full w-full grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 bg-space p-3">
            {/* Earth Tilted Observer */}
            <div className="flex flex-col items-center justify-center p-2">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70 mb-1">
                Where You Stand
              </p>
              <svg
                viewBox="0 0 360 360"
                className="w-full max-h-[360px]"
                role="img"
                aria-label="Observer standing on curved Earth looking into space"
              >
                <line
                  x1={earthCx}
                  y1={22}
                  x2={earthCx}
                  y2={338}
                  stroke="#FFD166"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
                <circle cx={earthCx} cy={earthCy} r={earthR} fill="#56B5E9" />
                <circle
                  cx={earthCx}
                  cy={earthCy}
                  r={earthR - 3}
                  fill="none"
                  stroke="#65C995"
                  strokeWidth={7}
                />
                {/* Horizon Tangent */}
                <line
                  x1={obsX - tx * 110}
                  y1={obsY - ty * 110}
                  x2={obsX + tx * 110}
                  y2={obsY + ty * 110}
                  stroke="#FF9566"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
                <ObserverFigure
                  x={obsX}
                  y={obsY}
                  height={22}
                  rotationDeg={90 - latitudeDeg}
                  color="#FFFFFF"
                />
                <text x={earthCx} y={14} textAnchor="middle" fill="#FFD166" fontSize="11" fontWeight="700">
                  ↑ North Star Direction
                </text>
              </svg>
            </div>

            {/* Immersive Night Sky */}
            <div className="flex flex-col items-center justify-center p-2">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70 mb-1">
                Your Night Sky
              </p>
              <svg
                viewBox="0 0 370 370"
                className="w-full max-h-[360px]"
                role="img"
                aria-label="Visible stars and constellations from your latitude"
              >
                <defs>
                  <clipPath id="sky-dome-play-clip">
                    <circle cx={skyCx} cy={skyCy} r={skyRadius} />
                  </clipPath>
                </defs>
                <circle
                  cx={skyCx}
                  cy={skyCy}
                  r={skyRadius}
                  fill="#07101C"
                  stroke="#FF9566"
                  strokeWidth={2.5}
                />
                <g clipPath="url(#sky-dome-play-clip)">
                  {trailPaths.map((tr) =>
                    tr.d ? (
                      <path
                        key={tr.id}
                        d={tr.d}
                        fill="none"
                        stroke="rgba(86, 181, 233, 0.25)"
                        strokeWidth={1.2}
                      />
                    ) : null
                  )}
                  {showConstellations &&
                    CONSTELLATIONS.map((c) =>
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
                            stroke="#56B5E9"
                            strokeOpacity={0.65}
                            strokeWidth={1.4}
                          />
                        );
                      })
                    )}

                  {STARS.map((star) => {
                    const pos = starPositions[star.id];
                    if (!pos?.visible) return null;
                    const r = Math.max(1.8, 4 - star.magnitude * 0.45);
                    const highlight =
                      star.id === "polaris" || star.id === "acrux";
                    return (
                      <g key={star.id}>
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={highlight ? 4.5 : r}
                          fill={star.isPoleReference ? "#FFD166" : "#FFFFFF"}
                        />
                        {highlight && (
                          <text
                            x={pos.x + 7}
                            y={pos.y + 4}
                            fill="#FFD166"
                            fontSize="11"
                            fontWeight="700"
                          >
                            {star.id === "acrux" ? "Southern Cross" : "Polaris"}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
                <text x={skyCx} y={skyCy - skyRadius - 10} textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">N</text>
                <text x={skyCx} y={skyCy + skyRadius + 18} textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">S</text>
                <text x={skyCx - skyRadius - 14} y={skyCy + 4} textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">E</text>
                <text x={skyCx + skyRadius + 14} y={skyCy + 4} textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">W</text>
              </svg>
            </div>
          </div>
        }
        primaryControls={
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-bold">
              <span id="stars-lat-label">Travel North or South</span>
              <span className="text-primary">
                {Math.abs(latitudeDeg).toFixed(1)}°{" "}
                {latitudeDeg >= 0 ? "N" : "S"} (Pole at{" "}
                {Math.max(0, Math.abs(poleInfo.northPoleAltitudeDeg)).toFixed(0)}°)
              </span>
            </div>
            <Slider
              aria-labelledby="stars-lat-label"
              label="Observer latitude"
              accentColor={experiment.accentColor}
              min={-90}
              max={90}
              step={0.5}
              value={[latitudeDeg]}
              onValueChange={([v]) => setLatitudeDeg(v)}
            />
            <div className="flex flex-wrap gap-2">
              {LATITUDE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setLatitudeDeg(p.lat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                    Math.abs(latitudeDeg - p.lat) < 0.8
                      ? "bg-primary text-white"
                      : "bg-background text-foreground hover:bg-secondary-bg"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs font-semibold items-center">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause sky</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Spin night sky</span>
                  </>
                )}
              </Button>
            </div>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show star trails</span>
              <Switch
                checked={showStarTrails}
                onCheckedChange={setShowStarTrails}
              />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show constellations</span>
              <Switch
                checked={showConstellations}
                onCheckedChange={setShowConstellations}
              />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
