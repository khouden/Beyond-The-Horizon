"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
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
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { createEarthTextureCanvas } from "@/lib/geography/world-data";
import { DEG_TO_RAD, MOON_ORBITAL_INCLINATION_DEG } from "@/lib/science/constants";
import { calculateLunarEclipseGeometry } from "@/lib/science/astronomy";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useWebGLSupport } from "@/hooks/use-webgl-support";

export const LUNAR_ECLIPSE_MATH: ExperimentMathSection = {
  summary:
    "Earth casts two concentric conical shadows away from the Sun: the dark central umbra (where direct sunlight is completely blocked) and the outer penumbra (where Earth blocks only part of the Sun).",
  formulas: [
    {
      label: "Moon Center Offset from Shadow Axis",
      latex: "d_{\\text{axis}} = \\sqrt{(D_M \\sin\\phi)^2 + (D_M \\sin i \\cos\\phi)^2}",
      description:
        "Orbital angle φ past opposition and orbital inclination i determine whether the Moon intersects the shadow cones.",
    },
    {
      label: "Circle Intersection Overlap",
      latex: "f = \\frac{\\text{Area}(M \\cap U)}{\\pi r_M^2}",
      description:
        "Geometric area overlap between the lunar disk and Earth's circular umbral cross-section at Moon distance.",
    },
  ],
  variables: [
    { symbol: "φ", meaning: "Moon orbital angle from anti-solar axis", unit: "degrees" },
    { symbol: "i", meaning: "Orbital inclination offset at full moon", unit: "degrees" },
    { symbol: "r_U, r_P", meaning: "Umbra and penumbra radii at Moon", unit: "Earth radii" },
    { symbol: "r_M", meaning: "Moon radius (~0.272 R_E)", unit: "Earth radii" },
  ],
  assumptions: [
    "Object sizes and orbital distances in the 3D view are exaggerated so the umbra and penumbra remain visible together.",
    "The Moon's actual orbit is tilted by ~5.145° to the ecliptic, so eclipses occur only near orbital nodes.",
    "The coppery red glow during totality is an illustrative representation of atmospheric Rayleigh scattering and refraction.",
  ],
  workedExample:
    "When inclination offset i ≈ 0° (near an orbital node) and φ = 0°, the Moon passes straight through the ~0.72 R_E umbra (total eclipse). When i = 5.145°, the Moon passes well above the 1.15 R_E penumbra—no eclipse occurs.",
};

type CameraPreset = "overview" | "anti-solar" | "moon-focus";

const ECLIPSE_PRESETS = [
  { id: "none", label: "No Eclipse (5.1° tilt)", phaseDeg: 0, inclinationDeg: 5.145 },
  { id: "penumbral", label: "Penumbral", phaseDeg: 0, inclinationDeg: 3.1 },
  { id: "partial", label: "Partial", phaseDeg: 0, inclinationDeg: 2.1 },
  { id: "total", label: "Total", phaseDeg: 0, inclinationDeg: 0 },
];

function Eclipse3DScene({
  phaseDeg,
  inclinationDeg,
  showUmbra,
  showPenumbra,
  showOrbit,
  cameraPreset,
}: {
  phaseDeg: number;
  inclinationDeg: number;
  showUmbra: boolean;
  showPenumbra: boolean;
  showOrbit: boolean;
  cameraPreset: CameraPreset;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  const earthTexture = useMemo(() => {
    const canvas = createEarthTextureCanvas({ width: 1024, height: 512 });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => earthTexture.dispose();
  }, [earthTexture]);

  // Moon position in scene units (Sun at [-18, 0, 0], Earth at [0, 0, 0], anti-solar along +X)
  const orbitR = 7.2;
  const phaseRad = phaseDeg * DEG_TO_RAD;
  const incRad = inclinationDeg * DEG_TO_RAD;
  const moonPos = useMemo<[number, number, number]>(
    () => [
      orbitR * Math.cos(phaseRad),
      orbitR * Math.sin(incRad) * Math.cos(phaseRad),
      orbitR * Math.sin(phaseRad),
    ],
    [phaseRad, incRad]
  );

  const orbitPts = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([
        orbitR * Math.cos(a),
        orbitR * Math.sin(incRad) * Math.cos(a),
        orbitR * Math.sin(a),
      ]);
    }
    return pts;
  }, [incRad]);

  const lastPresetRef = useRef<CameraPreset | null>(null);

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    if (cameraPreset === "moon-focus") {
      ctrl.object.position.set(
        moonPos[0] + 1.2,
        moonPos[1] + 1.2,
        moonPos[2] + 3.2
      );
      ctrl.target.set(moonPos[0], moonPos[1], moonPos[2]);
      ctrl.update();
    } else if (lastPresetRef.current !== cameraPreset) {
      if (cameraPreset === "overview") {
        ctrl.object.position.set(2.5, 6.2, 13.5);
        ctrl.target.set(3.2, 0, 0);
      } else {
        ctrl.object.position.set(-4.5, 1.4, 0.2);
        ctrl.target.set(6.5, 0, 0);
      }
      ctrl.update();
    }
    lastPresetRef.current = cameraPreset;
  }, [cameraPreset, moonPos]);

  const eclipse = calculateLunarEclipseGeometry(phaseDeg, inclinationDeg);
  const moonColor =
    eclipse.phase === "total"
      ? "#B84A2E"
      : eclipse.phase === "partial"
      ? "#A39B93"
      : eclipse.phase === "penumbral"
      ? "#BDBBB6"
      : "#E6E4DD";

  return (
    <>
      <ambientLight intensity={0.22} />
      <directionalLight position={[-18, 0, 0]} intensity={2.7} color="#FFF6DC" />

      {/* Sun Indicator at left */}
      <mesh position={[-13.5, 0, 0]}>
        <sphereGeometry args={[1.45, 32, 24]} />
        <meshBasicMaterial color="#E9B949" />
      </mesh>

      {/* Earth at origin */}
      <mesh>
        <sphereGeometry args={[0.95, 48, 32]} />
        <meshStandardMaterial map={earthTexture} roughness={0.85} />
      </mesh>

      {/* Umbra cone (tapers away from Earth along +X) */}
      {showUmbra && (
        <mesh position={[5.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.95, 0.42, 11, 32, 1, true]} />
          <meshBasicMaterial
            color="#04080F"
            transparent
            opacity={0.48}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Penumbra cone (flares outward along +X) */}
      {showPenumbra && (
        <mesh position={[5.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.95, 1.55, 11, 32, 1, true]} />
          <meshBasicMaterial
            color="#64707B"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {showOrbit && (
        <Line points={orbitPts} color="#6ea8e5" lineWidth={1.2} transparent opacity={0.55} />
      )}

      {/* Moon */}
      <mesh position={moonPos}>
        <sphereGeometry args={[0.27, 32, 24]} />
        <meshStandardMaterial color={moonColor} roughness={0.9} />
      </mesh>

      <OrbitControls ref={controlsRef} enablePan={false} minDistance={2.5} maxDistance={22} />
    </>
  );
}

export function LunarEclipseLab() {
  const experiment = EXPERIMENT_BY_SLUG["lunar-eclipse"];
  const reducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [mode, setMode] = useState<LearningMode>("explore");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [phaseDeg, setPhaseDeg] = useState(-4.2);
  const [inclinationDeg, setInclinationDeg] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showUmbra, setShowUmbra] = useState(true);
  const [showPenumbra, setShowPenumbra] = useState(true);
  const [showOrbit, setShowOrbit] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [showAnnotations, setShowAnnotations] = useState(true);

  // Shape comparison tilt state (0 = face-on, 90 = edge-on)
  const [shapeTiltDeg, setShapeTiltDeg] = useState(55);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhaseDeg((prev) => {
        const next = prev + dt * 3.5 * playbackSpeed;
        if (next >= 12) return -12;
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion, playbackSpeed]);

  const handleModeChange = (nextMode: LearningMode) => {
    setMode(nextMode);
    if (nextMode === "guided") {
      setIsPlaying(false);
      applyGuidedStep(0);
    }
  };

  const applyGuidedStep = (idx: number) => {
    setActiveStepIndex(idx);
    setInclinationDeg(0);
    if (idx === 0) setPhaseDeg(-9);
    if (idx === 1) setPhaseDeg(-3.6);
    if (idx === 2) setPhaseDeg(-2.2);
    if (idx === 3) {
      setPhaseDeg(0);
      setShapeTiltDeg(65);
    }
  };

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setMode("explore");
    setActiveStepIndex(0);
    setPhaseDeg(-4.2);
    setInclinationDeg(0);
    setPlaybackSpeed(1);
    setShowUmbra(true);
    setShowPenumbra(true);
    setShowOrbit(true);
    setCameraPreset("overview");
    setShapeTiltDeg(55);
    setShowAnnotations(true);
  }, []);

  const geometry = calculateLunarEclipseGeometry(phaseDeg, inclinationDeg);

  // 2D shadow cross-section coordinates
  const crossW = 360;
  const crossH = 220;
  const crossCx = crossW / 2;
  const crossCy = crossH / 2;
  const pxPerUnit = 68;
  const phaseRad = phaseDeg * DEG_TO_RAD;
  const incRad = inclinationDeg * DEG_TO_RAD;
  const moonX = crossCx + 18 * Math.sin(phaseRad) * pxPerUnit;
  const moonY = crossCy - 18 * Math.sin(incRad) * Math.cos(phaseRad) * pxPerUnit;
  const moonR = geometry.moonRadiusUnits * pxPerUnit;
  const umbraR = geometry.umbraRadiusAtMoonUnits * pxPerUnit;
  const penumbraR = geometry.penumbraRadiusAtMoonUnits * pxPerUnit;

  // Sphere vs Disk projected shadow widths
  const diskScaleY = Math.max(0.06, Math.cos(shapeTiltDeg * DEG_TO_RAD));

  const measurements = [
    {
      label: "Eclipse Phase",
      value: geometry.phase.toUpperCase(),
      accent: "highlight" as const,
    },
    {
      label: "Umbra Coverage",
      value: `${(geometry.umbraCoverageFraction * 100).toFixed(1)}%`,
      accent: "primary" as const,
    },
    {
      label: "Penumbra Coverage",
      value: `${(geometry.penumbraCoverageFraction * 100).toFixed(1)}%`,
    },
    {
      label: "Orbital Angle φ",
      value: `${phaseDeg.toFixed(1)}°`,
    },
    {
      label: "Orbital Tilt Offset",
      value: `${inclinationDeg.toFixed(2)}°`,
      note: `Actual orbit tilt: ~${MOON_ORBITAL_INCLINATION_DEG}°`,
    },
    {
      label: "Axis Separation",
      value: `${geometry.moonOffsetFromShadowAxisUnits.toFixed(2)} R_E`,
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
      math={LUNAR_ECLIPSE_MATH}
      liveMathResult={
        <p className="font-mono text-xs sm:text-sm text-foreground">
          Phase: <strong>{geometry.phase}</strong> —{" "}
          {(geometry.umbraCoverageFraction * 100).toFixed(1)}% umbral overlap at axis
          separation {geometry.moonOffsetFromShadowAxisUnits.toFixed(2)} R_E.
        </p>
      }
    >
      <ExperimentLaboratory
        instruction="Sweep the Moon through Earth's shadow or tilt its orbit, then rotate the sphere and disk below to compare their shadows."
        mode={mode}
        onModeChange={handleModeChange}
        guidedSteps={experiment.guidedSteps}
        activeStepIndex={activeStepIndex}
        onStepChange={applyGuidedStep}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          setPhaseDeg(-11);
          setIsPlaying(true);
        }}
        onReset={handleReset}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((s) => !s)}
        measurements={measurements}
        measurementColumns={3}
        darkCanvas
        exaggerationNotice="3D object sizes & orbital distances are compressed for visibility; shadow overlap is computed geometrically."
        legend={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-space border border-border" />{" "}
              Umbra (full shadow)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-muted/50" /> Penumbra (partial shadow)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B84A2E]" /> Coppery red glow (illustrative atmospheric scattering)
            </span>
          </div>
        }
        visualization={
          <div className="flex h-full w-full flex-col divide-y divide-white/10">
            {/* Top: 3D Alignment Scene (or 2D Fallback) */}
            <div className="relative h-[290px] w-full bg-space">
              {webglSupported ? (
                <Canvas
                  dpr={[1, 2]}
                  camera={{ position: [2.5, 6.2, 13.5], fov: 40 }}
                >
                  <Eclipse3DScene
                    phaseDeg={phaseDeg}
                    inclinationDeg={inclinationDeg}
                    showUmbra={showUmbra}
                    showPenumbra={showPenumbra}
                    showOrbit={showOrbit}
                    cameraPreset={cameraPreset}
                  />
                </Canvas>
              ) : (
                <div className="flex h-full items-center justify-center p-4 text-xs font-mono text-white/75">
                  3D scene unavailable (WebGL disabled). Use the synchronized 2D geometric cross-section below.
                </div>
              )}

              {showAnnotations && (
                <div className="pointer-events-none absolute bottom-2.5 left-3 flex flex-wrap gap-2 font-mono text-[10px] text-white/75">
                  <span>← Sun (left)</span>
                  <span>·</span>
                  <span>Earth at center</span>
                  <span>·</span>
                  <span>Drag to orbit camera</span>
                </div>
              )}
            </div>

            {/* Bottom Split: Synchronized 2D Shadow Cross-Section & Sphere vs Disk Test */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 bg-[#0C1726]">
              {/* Synchronized Moon Shadow Close-Up */}
              <div className="p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/70 mb-1.5">
                  Synchronized Shadow Cross-Section (Moon View)
                </p>
                <svg
                  viewBox={`0 0 ${crossW} ${crossH}`}
                  className="w-full max-h-[190px]"
                  role="img"
                  aria-label="2D cross-section of Earth's penumbra and umbra cones with the Moon passing through"
                >
                  <defs>
                    <clipPath id="moon-disk-clip">
                      <circle cx={moonX} cy={moonY} r={moonR} />
                    </clipPath>
                  </defs>

                  {showPenumbra && (
                    <circle
                      cx={crossCx}
                      cy={crossCy}
                      r={penumbraR}
                      fill="rgba(160, 174, 192, 0.14)"
                      stroke="rgba(160, 174, 192, 0.4)"
                      strokeDasharray="4 4"
                    />
                  )}
                  {showUmbra && (
                    <circle
                      cx={crossCx}
                      cy={crossCy}
                      r={umbraR}
                      fill="rgba(4, 8, 15, 0.72)"
                      stroke="rgba(217, 119, 69, 0.55)"
                      strokeWidth={1.2}
                    />
                  )}

                  {/* Bright Moon */}
                  <circle cx={moonX} cy={moonY} r={moonR} fill="#EAE7DC" />

                  {/* Penumbral & Umbral shading clipped strictly to actual shadow circles */}
                  <g clipPath="url(#moon-disk-clip)">
                    {showPenumbra && (
                      <circle
                        cx={crossCx}
                        cy={crossCy}
                        r={penumbraR}
                        fill="rgba(10, 15, 25, 0.28)"
                      />
                    )}
                    {showUmbra && (
                      <circle
                        cx={crossCx}
                        cy={crossCy}
                        r={umbraR}
                        fill={
                          geometry.phase === "total"
                            ? "rgba(184, 74, 46, 0.88)"
                            : "rgba(9, 14, 24, 0.88)"
                        }
                      />
                    )}
                  </g>
                  <circle
                    cx={moonX}
                    cy={moonY}
                    r={moonR}
                    fill="none"
                    stroke="rgba(255,255,255,0.4)"
                  />

                  {showAnnotations && (
                    <>
                      <text x={crossCx} y={crossCy - penumbraR - 6} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="var(--font-mono)">
                        Penumbra
                      </text>
                      <text x={crossCx} y={crossCy - umbraR + 12} textAnchor="middle" fill="#D97745" fontSize="9" fontFamily="var(--font-mono)">
                        Umbra
                      </text>
                    </>
                  )}
                </svg>
              </div>

              {/* Sphere vs Disk Silhouette Comparison */}
              <div className="p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/70">
                    Shape Test: Tilt = {shapeTiltDeg}°
                  </p>
                  <span className="font-mono text-[10px] text-sunlight">
                    Sphere vs. Flat Disk
                  </span>
                </div>
                <svg
                  viewBox="0 0 360 190"
                  className="w-full max-h-[190px]"
                  role="img"
                  aria-label="Comparison of shadows cast by a rotated sphere versus a tilted flat disk"
                >
                  {/* Left: Sphere */}
                  <text x={90} y={20} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="var(--font-mono)">
                    Sphere Shadow
                  </text>
                  <circle cx={90} cy={95} r={42} fill="#050A12" stroke="#74A68C" strokeWidth={1.5} />
                  <text x={90} y={162} textAnchor="middle" fill="#74A68C" fontSize="9.5" fontFamily="var(--font-mono)">
                    Always Circular
                  </text>

                  {/* Right: Tilted Flat Disk */}
                  <text x={270} y={20} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="var(--font-mono)">
                    Flat Disk Shadow
                  </text>
                  <ellipse
                    cx={270}
                    cy={95}
                    rx={42}
                    ry={42 * diskScaleY}
                    fill="#050A12"
                    stroke="#D97745"
                    strokeWidth={1.5}
                  />
                  <text x={270} y={162} textAnchor="middle" fill="#D97745" fontSize="9.5" fontFamily="var(--font-mono)">
                    {shapeTiltDeg < 12
                      ? "Circular only face-on"
                      : shapeTiltDeg > 78
                      ? "Thin line edge-on"
                      : "Elliptical when tilted"}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        }
        controls={
          <>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">
                Eclipse Presets
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {ECLIPSE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setPhaseDeg(p.phaseDeg);
                      setInclinationDeg(p.inclinationDeg);
                    }}
                    className="rounded border border-border bg-background px-2.5 py-1.5 text-left text-xs hover:border-primary cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="moon-phase-slider">Moon Orbital Position φ</label>
                <span className="font-mono text-muted">
                  {phaseDeg.toFixed(1)}°
                </span>
              </div>
              <Slider
                id="moon-phase-slider"
                label="Moon orbital angle"
                min={-12}
                max={12}
                step={0.2}
                value={[phaseDeg]}
                onValueChange={([v]) => {
                  setIsPlaying(false);
                  setPhaseDeg(v);
                }}
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label
                  htmlFor="moon-tilt-slider"
                  className="flex items-center gap-1"
                >
                  Orbital Tilt Offset
                  <ScienceTooltip
                    term="Orbital inclination"
                    explanation="Because the Moon's orbit is tilted ~5.145° to Earth's orbital plane, most full moons pass above or below Earth's shadow."
                  />
                </label>
                <span className="font-mono text-muted">
                  {inclinationDeg.toFixed(2)}°
                </span>
              </div>
              <Slider
                id="moon-tilt-slider"
                label="Orbital inclination offset"
                min={-5.15}
                max={5.15}
                step={0.1}
                value={[inclinationDeg]}
                onValueChange={([v]) => setInclinationDeg(v)}
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="shape-tilt-slider">Sphere vs. Disk Tilt</label>
                <span className="font-mono text-muted">{shapeTiltDeg}°</span>
              </div>
              <Slider
                id="shape-tilt-slider"
                label="Sphere and disk orientation tilt"
                min={0}
                max={88}
                step={1}
                value={[shapeTiltDeg]}
                onValueChange={([v]) => setShapeTiltDeg(v)}
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">
                3D Camera View
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ["overview", "Orbit"],
                    ["anti-solar", "Shadow"],
                    ["moon-focus", "Moon"],
                  ] as [CameraPreset, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCameraPreset(id)}
                    className={`rounded border px-2 py-1.5 text-xs cursor-pointer ${
                      cameraPreset === id
                        ? "border-primary bg-[#EFF4FD] text-primary font-semibold"
                        : "border-border bg-background text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-border pt-3 text-xs">
              <div className="flex justify-between items-center">
                <label htmlFor="eclipse-speed">Playback Speed</label>
                <span className="font-mono text-muted">{playbackSpeed}×</span>
              </div>
              <Slider
                id="eclipse-speed"
                label="Playback speed"
                min={0.5}
                max={3}
                step={0.5}
                value={[playbackSpeed]}
                onValueChange={([v]) => setPlaybackSpeed(v)}
              />
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show umbra cone</span>
                <Switch checked={showUmbra} onCheckedChange={setShowUmbra} />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show penumbra cone</span>
                <Switch
                  checked={showPenumbra}
                  onCheckedChange={setShowPenumbra}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Show orbital path</span>
                <Switch checked={showOrbit} onCheckedChange={setShowOrbit} />
              </label>
            </div>
          </>
        }
      />
    </ExperimentShell>
  );
}
