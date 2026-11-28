"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ExperimentLaboratory,
  type LearningMode,
} from "@/components/simulation/experiment-laboratory";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
import { EarthGlobe3D } from "@/components/graphics/earth-globe-3d";
import { ObserverFigure } from "@/components/graphics/observer";
import { ScientificArrow } from "@/components/graphics/scientific-arrow";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { DEG_TO_RAD, EARTH_MEAN_RADIUS_M } from "@/lib/science/constants";
import {
  calculateGravitationalAcceleration,
  stepRadialFreeFall,
} from "@/lib/science/gravity";
import { formatAcceleration, formatLengthSI } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const GRAVITY_MATH: ExperimentMathSection = {
  summary:
    "Outside a spherically symmetric planet, Newtonian gravitation pulls every mass radially inward toward Earth's center with magnitude proportional to 1/r², defining 'down' locally at every point.",
  formulas: [
    {
      label: "Newtonian Gravitational Acceleration",
      latex: "g(r) = \\frac{GM}{r^2} = \\frac{GM}{(R + h)^2}",
      description:
        "Valid outside Earth's surface (r ≥ R). Doubles of distance reduce acceleration by a factor of four.",
    },
    {
      label: "Vector Acceleration Toward Earth's Center",
      latex: "\\mathbf{a} = -\\frac{GM}{\\|\\mathbf{r}\\|^3}\\,\\mathbf{r}",
      description:
        "Points opposite the outward radial position vector r—never toward the bottom of an external screen.",
    },
  ],
  variables: [
    { symbol: "G", meaning: "Gravitational constant", unit: "6.6743 × 10⁻¹¹ m³ kg⁻¹ s⁻²" },
    { symbol: "M", meaning: "Earth mass", unit: "5.9722 × 10²⁴ kg" },
    { symbol: "R", meaning: "Mean Earth radius", unit: "6,371,000 m" },
    { symbol: "h", meaning: "Altitude above surface (h ≥ 0)", unit: "m" },
  ],
  assumptions: [
    "Exterior inverse-square law applies strictly outside Earth (h ≥ 0); inside Earth, enclosed mass decreases with radius.",
    "Real local gravity varies slightly (~0.5%) due to Earth's rotation (centrifugal effect), oblate bulge, altitude, and crustal density.",
    "Gravity alone explains radial attraction on a planet; other geometric experiments establish Earth's radius and curvature.",
  ],
  workedExample:
    "At sea level (r = R = 6,371 km), g ≈ 9.82 m/s² (mean spherical). At altitude h = R (r = 2R = 12,742 km), g = 9.82 / 4 ≈ 2.45 m/s².",
};

export function GravityLab() {
  const experiment = EXPERIMENT_BY_SLUG["gravity"];
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [cameraFrame, setCameraFrame] = useState<"global" | "local">("global");
  const [observerAngleDeg, setObserverAngleDeg] = useState(145);
  const [observerCount, setObserverCount] = useState(6);
  const [dropStartAltKm, setDropStartAltKm] = useState(2200);
  const [currentAltKm, setCurrentAltKm] = useState(2200);
  const [velocityMps, setVelocityMps] = useState(0);
  const [isFalling, setIsFalling] = useState(false);
  const [showGravityVectors, setShowGravityVectors] = useState(true);
  const [showLocalHorizontal, setShowLocalHorizontal] = useState(true);
  const [showLocalVertical, setShowLocalVertical] = useState(true);
  const [showFieldLines, setShowFieldLines] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);

  // Free-fall animation loop scaled smoothly so dropping from 2200 km finishes in ~2.5s
  useEffect(() => {
    if (!isFalling || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    // Use accelerated physical time-scale (e.g. 220x real speed for orbital drop visibility)
    const timeScale = 220;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Sub-step physics for accuracy
      setCurrentAltKm((altKm) => {
        let altM = altKm * 1000;
        let vel = velocityMps;
        const subSteps = 6;
        const subDt = (dt * timeScale) / subSteps;
        let landed = false;
        for (let i = 0; i < subSteps; i++) {
          const step = stepRadialFreeFall(altM, vel, Math.min(0.1, subDt / 10));
          altM = step.altitudeM;
          vel = step.radialVelocityMps;
          if (step.landed) {
            landed = true;
            break;
          }
        }
        setVelocityMps(vel);
        if (landed) {
          setIsFalling(false);
          return 0;
        }
        return altM / 1000;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isFalling, reducedMotion, velocityMps]);

  const triggerDrop = () => {
    if (reducedMotion) {
      setCurrentAltKm(0);
      setVelocityMps(0);
      setIsFalling(false);
      return;
    }
    setCurrentAltKm(dropStartAltKm);
    setVelocityMps(0);
    setIsFalling(true);
  };

  const handleModeChange = (nextMode: LearningMode) => {
    setMode(nextMode);
    if (nextMode === "guided") {
      setIsFalling(false);
      applyGuidedStep(0);
    }
  };

  const applyGuidedStep = (idx: number) => {
    setActiveStepIndex(idx);
    setViewMode("2d");
    if (idx === 0) {
      setCameraFrame("global");
      setObserverAngleDeg(180);
    } else if (idx === 1) {
      setCameraFrame("global");
      setShowGravityVectors(true);
      setShowFieldLines(true);
    } else if (idx === 2) {
      setCameraFrame("global");
      setObserverAngleDeg(145);
      setDropStartAltKm(2500);
      setCurrentAltKm(2500);
      setVelocityMps(0);
      setIsFalling(true);
    } else {
      setCameraFrame("local");
    }
  };

  const handleReset = useCallback(() => {
    setIsFalling(false);
    setMode("explore");
    setActiveStepIndex(0);
    setViewMode("2d");
    setCameraFrame("global");
    setObserverAngleDeg(145);
    setObserverCount(6);
    setDropStartAltKm(2200);
    setCurrentAltKm(2200);
    setVelocityMps(0);
    setShowGravityVectors(true);
    setShowLocalHorizontal(true);
    setShowLocalVertical(true);
    setShowFieldLines(true);
    setShowAnnotations(true);
  }, []);

  const gravInfo = calculateGravitationalAcceleration(currentAltKm * 1000);
  const startGravInfo = calculateGravitationalAcceleration(dropStartAltKm * 1000);

  // SVG Cross-section coordinates
  const svgW = 720;
  const svgH = 480;
  const cx = svgW / 2;
  const cy = svgH / 2;
  const earthR = 115;

  // Compute rotation when in "local" observer perspective so chosen observer stands upright at top
  const sceneRotation = cameraFrame === "local" ? -observerAngleDeg : 0;

  const obsAngles = Array.from(
    { length: observerCount },
    (_, i) => (i * 360) / observerCount
  );

  // Primary observer coordinates before scene rotation (0° = top)
  const primRad = observerAngleDeg * DEG_TO_RAD;
  const primNx = Math.sin(primRad);
  const primNy = -Math.cos(primRad);
  const primSurfX = cx + earthR * primNx;
  const primSurfY = cy + earthR * primNy;

  // Falling object position along radial vector
  const objPixelOffset = (currentAltKm / EARTH_MEAN_RADIUS_M) * 1000 * earthR;
  const objX = cx + (earthR + objPixelOffset) * primNx;
  const objY = cy + (earthR + objPixelOffset) * primNy;

  // Tangent direction perpendicular to normal (primNx, primNy)
  const tanX = -primNy;
  const tanY = primNx;

  const measurements = [
    {
      label: "Observer Position Angle",
      value: `${observerAngleDeg.toFixed(0)}°`,
      note:
        observerAngleDeg > 120 && observerAngleDeg < 240
          ? "Southern / antipodal side"
          : "Northern / upper side",
    },
    {
      label: "Object Altitude",
      value: formatLengthSI(currentAltKm * 1000, 0),
      accent: "primary" as const,
      note: currentAltKm === 0 ? "Rested on surface" : "Above surface",
    },
    {
      label: "Local Gravity g(r)",
      value: formatAcceleration(gravInfo.accelerationMps2, 2),
      accent: "highlight" as const,
      note: `${(gravInfo.ratioToSurface * 100).toFixed(1)}% of surface g₀`,
    },
    {
      label: "At Release Altitude",
      value: formatAcceleration(startGravInfo.accelerationMps2, 2),
      note: `r = ${(1 + dropStartAltKm / 6371).toFixed(2)} R_E`,
    },
    {
      label: "Camera Reference Frame",
      value: cameraFrame === "global" ? "Space / Global" : "Local Ground Horizontal",
    },
    {
      label: "Universal 'Down'?",
      value: "No — radial inward",
    },
  ];

  // Convert observerAngleDeg (0 = North Pole, 180 = South Pole) to 3D lat/lon for globe mode
  const obs3DLat = 90 - Math.abs(((observerAngleDeg + 180) % 360) - 180);
  const obs3DLon = observerAngleDeg <= 180 ? 0 : 180;

  return (
    <ExperimentShell
      experiment={experiment}
      activeStepIndex={mode === "guided" ? activeStepIndex : undefined}
      onSelectGuidedStep={(idx) => {
        setMode("guided");
        applyGuidedStep(idx);
      }}
      math={GRAVITY_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          At altitude h = {dropStartAltKm.toLocaleString("en-US")} km (r ={" "}
          {(1 + dropStartAltKm / 6371).toFixed(2)} R_E), gravitational
          acceleration g ={" "}
          <strong>{formatAcceleration(startGravInfo.accelerationMps2, 2)}</strong>{" "}
          ({(startGravInfo.ratioToSurface * 100).toFixed(1)}% of surface gravity).
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Move the primary observer anywhere around Earth, drop the test sphere, and switch to Local Ground View to experience their horizon."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={applyGuidedStep}
        isPlaying={isFalling}
        onTogglePlay={() => {
          if (currentAltKm === 0) triggerDrop();
          else setIsFalling((f) => !f);
        }}
        onRestart={triggerDrop}
        onReset={handleReset}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((s) => !s)}
        measurements={measurements}
        measurementColumns={3}
        darkCanvas
        legend={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-highlight" /> Radial gravity vector (points to center)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-sunlight" /> Local horizontal tangent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Falling test mass
            </span>
          </div>
        }
        visualization={
          viewMode === "3d" ? (
            <EarthGlobe3D
              ambientIntensity={0.62}
              showAxis
              showEquator
              pins={[
                {
                  id: "obs",
                  label: `Observer (${obs3DLat.toFixed(0)}°)`,
                  lat: obs3DLat,
                  lon: obs3DLon,
                  color: "#D97745",
                },
              ]}
              cameraPosition={[2.4, 0.8, 2.8]}
            />
          ) : (
            <div className="relative flex h-full w-full items-center justify-center bg-space p-2">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="h-full w-full max-h-[500px]"
                role="img"
                aria-label="Earth cross-section with radial observers, local horizon tangents, gravity vectors, and falling object"
              >
                <g
                  transform={`rotate(${sceneRotation}, ${cx}, ${cy})`}
                  style={{ transition: "transform 450ms ease-out" }}
                >
                  {/* Gravitational Field Lines */}
                  {showFieldLines &&
                    Array.from({ length: 12 }, (_, i) => {
                      const a = (i * 30) * DEG_TO_RAD;
                      const x1 = cx + (earthR + 125) * Math.sin(a);
                      const y1 = cy - (earthR + 125) * Math.cos(a);
                      const x2 = cx + (earthR + 8) * Math.sin(a);
                      const y2 = cy - (earthR + 8) * Math.cos(a);
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth={1}
                          strokeDasharray="3 4"
                        />
                      );
                    })}

                  {/* Earth Sphere */}
                  <circle cx={cx} cy={cy} r={earthR} fill="#2866AD" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={earthR - 4}
                    fill="none"
                    stroke="#74A68C"
                    strokeWidth={8}
                  />
                  <circle cx={cx} cy={cy} r={4} fill="#E9B949" />

                  {/* Background Observers around Earth */}
                  {obsAngles.map((ang) => {
                    const rad = ang * DEG_TO_RAD;
                    const nx = Math.sin(rad);
                    const ny = -Math.cos(rad);
                    const sx = cx + earthR * nx;
                    const sy = cy + earthR * ny;
                    return (
                      <g key={ang}>
                        <ObserverFigure
                          x={sx}
                          y={sy}
                          height={22}
                          rotationDeg={ang}
                          color="rgba(255,255,255,0.72)"
                        />
                        {showGravityVectors && (
                          <ScientificArrow
                            x1={sx + 4 * nx}
                            y1={sy + 4 * ny}
                            x2={sx - 34 * nx}
                            y2={sy - 34 * ny}
                            color="#D97745"
                            strokeWidth={1.6}
                            headSize={6}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Primary Interactive Observer */}
                  <g>
                    {showLocalVertical && (
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + (earthR + 120) * primNx}
                        y2={cy + (earthR + 120) * primNy}
                        stroke="rgba(255,255,255,0.4)"
                        strokeWidth={1.2}
                        strokeDasharray="4 4"
                      />
                    )}
                    {showLocalHorizontal && (
                      <line
                        x1={primSurfX - tanX * 95}
                        y1={primSurfY - tanY * 95}
                        x2={primSurfX + tanX * 95}
                        y2={primSurfY + tanY * 95}
                        stroke="#E9B949"
                        strokeWidth={1.8}
                        strokeDasharray="5 3"
                      />
                    )}
                    <ObserverFigure
                      x={primSurfX}
                      y={primSurfY}
                      height={28}
                      rotationDeg={observerAngleDeg}
                      color="#FFFFFF"
                    />
                    {showGravityVectors && (
                      <ScientificArrow
                        x1={primSurfX - 4 * primNx}
                        y1={primSurfY - 4 * primNy}
                        x2={primSurfX - 54 * primNx}
                        y2={primSurfY - 54 * primNy}
                        color="#D97745"
                        strokeWidth={2.4}
                        headSize={8}
                      />
                    )}
                  </g>

                  {/* Falling Test Mass */}
                  <g>
                    <circle
                      cx={objX}
                      cy={objY}
                      r={7}
                      fill="#245BDB"
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                    />
                    {currentAltKm > 0 && showGravityVectors && (
                      <ScientificArrow
                        x1={objX}
                        y1={objY}
                        x2={objX - 28 * primNx}
                        y2={objY - 28 * primNy}
                        color="#6ea8e5"
                        strokeWidth={1.8}
                        headSize={6}
                      />
                    )}
                  </g>
                </g>

                {showAnnotations && (
                  <>
                    <text x={18} y={28} fill="#FFFFFF" fontSize="11" fontFamily="var(--font-mono)">
                      Frame: {cameraFrame === "global" ? "Global View" : "Local Observer Ground View (Rotated)"}
                    </text>
                    <text x={18} y={45} fill="#E9B949" fontSize="10" fontFamily="var(--font-mono)">
                      Every observer stands upright relative to Earth&apos;s center
                    </text>
                  </>
                )}
              </svg>
            </div>
          )
        }
        controls={
          <>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">View Mode</p>
              <Tabs
                value={viewMode}
                onValueChange={(v) => setViewMode(v as "2d" | "3d")}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="2d">2D Cross-Section</TabsTrigger>
                  <TabsTrigger value="3d">3D Globe</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {viewMode === "2d" && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-foreground">
                  Camera Frame
                </p>
                <Tabs
                  value={cameraFrame}
                  onValueChange={(v) =>
                    setCameraFrame(v as "global" | "local")
                  }
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="global">Global</TabsTrigger>
                    <TabsTrigger value="local">Local Ground</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="obs-angle-slider">Observer Position</label>
                <span className="font-mono text-muted">
                  {observerAngleDeg}°
                </span>
              </div>
              <Slider
                id="obs-angle-slider"
                label="Observer position around Earth"
                min={0}
                max={360}
                step={5}
                value={[observerAngleDeg]}
                onValueChange={([v]) => setObserverAngleDeg(v)}
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="obs-count-slider">Ring Observers</label>
                <span className="font-mono text-muted">{observerCount}</span>
              </div>
              <Slider
                id="obs-count-slider"
                label="Number of observers around Earth"
                min={1}
                max={8}
                step={1}
                value={[observerCount]}
                onValueChange={([v]) => setObserverCount(v)}
              />
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex justify-between text-xs">
                <label htmlFor="drop-alt-slider">Release Altitude</label>
                <span className="font-mono text-muted">
                  {dropStartAltKm.toLocaleString("en-US")} km
                </span>
              </div>
              <Slider
                id="drop-alt-slider"
                label="Object release altitude"
                min={200}
                max={6371}
                step={100}
                value={[dropStartAltKm]}
                onValueChange={([v]) => {
                  setIsFalling(false);
                  setDropStartAltKm(v);
                  setCurrentAltKm(v);
                  setVelocityMps(0);
                }}
              />
              <Button
                type="button"
                variant="default"
                size="sm"
                className="w-full"
                onClick={triggerDrop}
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                Drop Object Toward Center
              </Button>
            </div>

            <div className="space-y-2.5 border-t border-border pt-3 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show gravity vectors</span>
                <Switch
                  checked={showGravityVectors}
                  onCheckedChange={setShowGravityVectors}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show local horizontal</span>
                <Switch
                  checked={showLocalHorizontal}
                  onCheckedChange={setShowLocalHorizontal}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show local vertical</span>
                <Switch
                  checked={showLocalVertical}
                  onCheckedChange={setShowLocalVertical}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show gravitational field lines</span>
                <Switch
                  checked={showFieldLines}
                  onCheckedChange={setShowFieldLines}
                />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
