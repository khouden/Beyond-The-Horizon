"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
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
import { formatAcceleration } from "@/lib/science/units";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export const GRAVITY_MATH: ExperimentMathSection = {
  summary:
    "Outside Earth, gravity pulls every object radially inward toward Earth's center—so 'down' always means toward the ground beneath your feet.",
  formulas: [
    {
      label: "Newton's Gravity",
      latex: "g(r) = \\frac{GM}{(R + h)^2}",
      description: "Pull gets weaker as you move farther from Earth's center.",
    },
    {
      label: "Direction Toward Center",
      latex: "\\mathbf{a} = -\\frac{GM}{\\|\\mathbf{r}\\|^3}\\,\\mathbf{r}",
      description: "Always points straight to Earth's center.",
    },
  ],
  variables: [
    { symbol: "G", meaning: "Gravitational constant", unit: "6.674 × 10⁻¹¹" },
    { symbol: "M", meaning: "Earth mass", unit: "5.972 × 10²⁴ kg" },
    { symbol: "R", meaning: "Earth radius", unit: "6,371 km" },
  ],
  assumptions: [
    "Applies outside Earth's surface (h ≥ 0).",
    "Real surface gravity varies slightly (~0.5%) due to Earth's spin and mountain ranges.",
  ],
  workedExample:
    "At sea level, g ≈ 9.82 m/s². One Earth-radius higher (r = 2R), gravity is one quarter (~2.45 m/s²).",
};

export function GravityLab() {
  const experiment = EXPERIMENT_BY_SLUG["gravity"];
  const reducedMotion = useReducedMotion();

  const [observerAngleDeg, setObserverAngleDeg] = useState(160);
  const [cameraFrame, setCameraFrame] = useState<"global" | "local">("global");
  const [observerCount, setObserverCount] = useState(5);
  const [dropStartAltKm, setDropStartAltKm] = useState(2400);
  const [currentAltKm, setCurrentAltKm] = useState(2400);
  const [isFalling, setIsFalling] = useState(false);
  const [droppedFromBottom, setDroppedFromBottom] = useState(false);
  const [showGravityArrows, setShowGravityArrows] = useState(true);
  const [show3DMode, setShow3DMode] = useState(false);

  const physicsRef = useRef({ altM: 2400 * 1000, velMps: 0 });
  const observerAngleRef = useRef(observerAngleDeg);

  useEffect(() => {
    observerAngleRef.current = observerAngleDeg;
  }, [observerAngleDeg]);

  useEffect(() => {
    if (!isFalling || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    // 450x real-time simulation lets a 2,400 km drop land smoothly in ~1.8 s
    const timeScale = 450;

    const tick = (now: number) => {
      const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000));
      last = now;

      let { altM, velMps } = physicsRef.current;
      let totalSimDt = dt * timeScale;
      let landed = false;

      while (totalSimDt > 0 && !landed) {
        const stepDt = Math.min(0.1, totalSimDt);
        const step = stepRadialFreeFall(altM, velMps, stepDt);
        altM = step.altitudeM;
        velMps = step.radialVelocityMps;
        landed = step.landed;
        totalSimDt -= stepDt;
      }

      physicsRef.current = { altM, velMps };
      setCurrentAltKm(altM / 1000);

      if (landed) {
        setIsFalling(false);
        const angle = observerAngleRef.current;
        if (angle >= 100 && angle <= 260) {
          setDroppedFromBottom(true);
        }
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isFalling, reducedMotion]);

  const dropApple = () => {
    if (reducedMotion) {
      physicsRef.current = { altM: 0, velMps: 0 };
      setCurrentAltKm(0);
      setIsFalling(false);
      if (observerAngleDeg >= 100 && observerAngleDeg <= 260) {
        setDroppedFromBottom(true);
      }
      return;
    }
    physicsRef.current = { altM: dropStartAltKm * 1000, velMps: 0 };
    setCurrentAltKm(dropStartAltKm);
    setIsFalling(true);
  };

  const handleReset = useCallback(() => {
    setIsFalling(false);
    setObserverAngleDeg(160);
    setCameraFrame("global");
    setObserverCount(5);
    setDropStartAltKm(2400);
    physicsRef.current = { altM: 2400 * 1000, velMps: 0 };
    setCurrentAltKm(2400);
    setDroppedFromBottom(false);
    setShowGravityArrows(true);
    setShow3DMode(false);
  }, []);

  const gravInfo = calculateGravitationalAcceleration(currentAltKm * 1000);

  const svgW = 720;
  const svgH = 440;
  const cx = svgW / 2;
  const cy = svgH / 2;
  const earthR = 112;
  const sceneRotation = cameraFrame === "local" ? -observerAngleDeg : 0;

  const obsAngles = Array.from(
    { length: observerCount },
    (_, i) => (i * 360) / observerCount
  );

  const primRad = observerAngleDeg * DEG_TO_RAD;
  const primNx = Math.sin(primRad);
  const primNy = -Math.cos(primRad);
  const primSurfX = cx + earthR * primNx;
  const primSurfY = cy + earthR * primNy;

  const objPxOffset = (currentAltKm / EARTH_MEAN_RADIUS_M) * 1000 * earthR;
  const appleX = cx + (earthR + objPxOffset) * primNx;
  const appleY = cy + (earthR + objPxOffset) * primNy;

  const tanX = -primNy;
  const tanY = primNx;

  const obs3DLat = 90 - Math.abs(((observerAngleDeg + 180) % 360) - 180);
  const obs3DLon = observerAngleDeg <= 180 ? 0 : 180;

  const discovered =
    droppedFromBottom ||
    (cameraFrame === "local" && observerAngleDeg >= 100 && observerAngleDeg <= 260);

  return (
    <ExperimentShell
      experiment={experiment}
      math={GRAVITY_MATH}
      liveMathResult={
        <p>
          Apple altitude: {currentAltKm.toFixed(0)} km · Gravity pull g ={" "}
          <strong>{formatAcceleration(gravInfo.accelerationMps2, 2)}</strong>.
        </p>
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage={
          cameraFrame === "local"
            ? "Whoa! From their view, the ground feels flat and gravity pulls straight down!"
            : "Drop the apple, or tap 'See their view' to flip into their perspective!"
        }
        discovered={discovered}
        discoveryTitle={experiment.discoveryTitle}
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        darkCanvas
        topOverlay={
          <span className="font-display rounded-full bg-[#EC6B9A] px-4 py-1 text-sm sm:text-base font-extrabold text-white shadow-sm">
            {cameraFrame === "local" ? "Explorer's Ground View" : "Space View"}
          </span>
        }
        visualization={
          show3DMode ? (
            <div className="h-[360px] sm:h-[440px]">
              <EarthGlobe3D
                ambientIntensity={0.62}
                showGraticule={false}
                cameraPosition={[2.2, 0.1, 4.7]}
                pins={[
                  {
                    id: "explorer",
                    label: "Explorer",
                    lat: obs3DLat,
                    lon: obs3DLon,
                    color: "#EC6B9A",
                  },
                  {
                    id: "north",
                    label: "North Pole",
                    lat: 80,
                    lon: 0,
                    color: "#65C995",
                  },
                  {
                    id: "south",
                    label: "Opposite Side",
                    lat: -80,
                    lon: 0,
                    color: "#FFD166",
                  },
                ]}
                animatedMarker={
                  currentAltKm > 0
                    ? {
                        lat: obs3DLat,
                        lon: obs3DLon,
                        altitude: (currentAltKm / 6371) * 0.45,
                      }
                    : null
                }
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-space p-2">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-full max-h-[460px]"
                role="img"
                aria-label="Explorers standing all around Earth with falling apple pointing toward center"
              >
                <g
                  transform={`rotate(${sceneRotation}, ${cx}, ${cy})`}
                  style={{ transition: "transform 480ms ease-out" }}
                >
                  <circle cx={cx} cy={cy} r={earthR} fill="#56B5E9" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={earthR - 4}
                    fill="none"
                    stroke="#65C995"
                    strokeWidth={8}
                  />
                  <circle cx={cx} cy={cy} r={5} fill="#FFD166" />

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
                        {showGravityArrows && (
                          <ScientificArrow
                            x1={sx - 2 * nx}
                            y1={sy - 2 * ny}
                            x2={sx - 34 * nx}
                            y2={sy - 34 * ny}
                            color="#FF9566"
                            strokeWidth={1.8}
                            headSize={6}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Local Tangent Ground */}
                  <line
                    x1={primSurfX - tanX * 88}
                    y1={primSurfY - tanY * 88}
                    x2={primSurfX + tanX * 88}
                    y2={primSurfY + tanY * 88}
                    stroke="#FFD166"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />

                  {/* Main Explorer */}
                  <ObserverFigure
                    x={primSurfX}
                    y={primSurfY}
                    height={30}
                    rotationDeg={observerAngleDeg}
                    color="#FFFFFF"
                  />

                  {showGravityArrows && (
                    <ScientificArrow
                      x1={primSurfX - 3 * primNx}
                      y1={primSurfY - 3 * primNy}
                      x2={primSurfX - 52 * primNx}
                      y2={primSurfY - 52 * primNy}
                      color="#EC6B9A"
                      strokeWidth={2.5}
                      headSize={8}
                    />
                  )}

                  {/* Red Playful Apple */}
                  <g transform={`translate(${appleX}, ${appleY}) rotate(${observerAngleDeg})`}>
                    <circle cx={0} cy={-6} r={9} fill="#EF4444" stroke="#FFF" strokeWidth={1.5} />
                    <path d="M 0 -15 Q 5 -20 9 -16 Q 4 -12 0 -15 Z" fill="#65C995" />
                  </g>
                </g>
              </svg>
            </div>
          )
        }
        primaryControls={
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-bold">
              <span id="explorer-pos-label">Walk Around Earth</span>
              <span className="text-primary">{observerAngleDeg}°</span>
            </div>
            <Slider
              aria-labelledby="explorer-pos-label"
              label="Explorer position around Earth"
              accentColor={experiment.accentColor}
              min={0}
              max={360}
              step={5}
              value={[observerAngleDeg]}
              onValueChange={([v]) => setObserverAngleDeg(v)}
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="default" onClick={dropApple}>
                Drop Apple!
              </Button>
              <Button
                type="button"
                variant={cameraFrame === "local" ? "default" : "secondary"}
                onClick={() =>
                  setCameraFrame((f) => (f === "global" ? "local" : "global"))
                }
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>
                  {cameraFrame === "local" ? "Back to Space View" : "See their view"}
                </span>
              </Button>
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs font-semibold items-center">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Apple height</span>
                <span>{dropStartAltKm} km</span>
              </div>
              <Slider
                label="Apple release height"
                min={300}
                max={6371}
                step={100}
                value={[dropStartAltKm]}
                onValueChange={([v]) => {
                  setIsFalling(false);
                  physicsRef.current = { altM: v * 1000, velMps: 0 };
                  setDropStartAltKm(v);
                  setCurrentAltKm(v);
                }}
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Explorers around Earth</span>
                <span>{observerCount}</span>
              </div>
              <Slider
                label="Number of explorers"
                min={1}
                max={8}
                step={1}
                value={[observerCount]}
                onValueChange={([v]) => setObserverCount(v)}
              />
            </div>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show gravity arrows</span>
              <Switch
                checked={showGravityArrows}
                onCheckedChange={setShowGravityArrows}
              />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>3D Globe view</span>
              <Switch checked={show3DMode} onCheckedChange={setShow3DMode} />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
