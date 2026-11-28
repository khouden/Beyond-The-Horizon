"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlaygroundShell } from "@/components/simulation/playground-shell";
import {
  ExperimentShell,
  type ExperimentMathSection,
} from "@/components/experiments/experiment-shell";
import { EXPERIMENT_BY_SLUG } from "@/data/experiments";
import { createEarthTextureCanvas } from "@/lib/geography/world-data";
import { DEG_TO_RAD } from "@/lib/science/constants";
import { calculateLunarEclipseGeometry } from "@/lib/science/astronomy";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useWebGLSupport } from "@/hooks/use-webgl-support";

export const LUNAR_ECLIPSE_MATH: ExperimentMathSection = {
  summary:
    "Earth casts two cones of shadow away from the Sun: a soft outer penumbra and a dark central umbra. Because Earth is a sphere, its shadow on the Moon is always circular.",
  formulas: [
    {
      label: "Moon Center Offset",
      latex:
        "d_{\\text{axis}} = \\sqrt{(D_M \\sin\\phi)^2 + (D_M \\sin i \\cos\\phi)^2}",
      description:
        "Determines whether the Moon crosses the penumbra, umbra, or misses above/below.",
    },
    {
      label: "Shadow Overlap",
      latex: "f = \\frac{\\text{Area}(M \\cap U)}{\\pi r_M^2}",
      description: "Fraction of the Moon covered by Earth's circular umbra.",
    },
  ],
  variables: [
    { symbol: "φ", meaning: "Moon orbital angle", unit: "degrees" },
    { symbol: "i", meaning: "Orbital tilt offset", unit: "degrees" },
    { symbol: "f", meaning: "Umbra coverage", unit: "0 to 1" },
  ],
  assumptions: [
    "Sizes and distances in the 3D view are compressed so you can see the Sun, Earth, and Moon together.",
    "The Moon's orbit is actually tilted ~5.1°, which is why eclipses don't happen every month.",
    "Coppery red color during totality represents sunlight refracted through Earth's atmosphere (illustrative).",
  ],
  workedExample:
    "When i = 0° and φ = 0°, the Moon passes straight into the center of Earth's circular umbra for a total eclipse.",
};

function Eclipse3DScene({
  phaseDeg,
  inclinationDeg,
  showUmbra,
  showPenumbra,
  showOrbit,
}: {
  phaseDeg: number;
  inclinationDeg: number;
  showUmbra: boolean;
  showPenumbra: boolean;
  showOrbit: boolean;
}) {
  const earthTexture = useMemo(() => {
    const canvas = createEarthTextureCanvas({ width: 1024, height: 512 });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => earthTexture.dispose();
  }, [earthTexture]);

  const orbitR = 7.2;
  const phaseRad = phaseDeg * DEG_TO_RAD;
  const incRad = inclinationDeg * DEG_TO_RAD;
  const moonPos: [number, number, number] = [
    orbitR * Math.cos(phaseRad),
    orbitR * Math.sin(incRad) * Math.cos(phaseRad),
    orbitR * Math.sin(phaseRad),
  ];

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

  const eclipse = calculateLunarEclipseGeometry(phaseDeg, inclinationDeg);
  const moonColor =
    eclipse.phase === "total"
      ? "#C85233"
      : eclipse.phase === "partial"
      ? "#A39B93"
      : eclipse.phase === "penumbral"
      ? "#C7C4BE"
      : "#F3F0E6";

  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight position={[-18, 0, 0]} intensity={2.7} color="#FFF6DC" />

      <mesh position={[-13, 0, 0]}>
        <sphereGeometry args={[1.45, 32, 24]} />
        <meshBasicMaterial color="#FFD166" />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.95, 48, 32]} />
        <meshStandardMaterial map={earthTexture} roughness={0.85} />
      </mesh>

      {showUmbra && (
        <mesh position={[5.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.95, 0.42, 11, 32, 1, true]} />
          <meshBasicMaterial
            color="#04080F"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {showPenumbra && (
        <mesh position={[5.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.95, 1.55, 11, 32, 1, true]} />
          <meshBasicMaterial
            color="#64748B"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {showOrbit && (
        <Line points={orbitPts} color="#56B5E9" lineWidth={1.3} transparent opacity={0.55} />
      )}

      <mesh position={moonPos}>
        <sphereGeometry args={[0.3, 32, 24]} />
        <meshStandardMaterial color={moonColor} roughness={0.9} />
      </mesh>

      <OrbitControls enablePan={false} minDistance={4} maxDistance={22} />
    </>
  );
}

export function LunarEclipseLab() {
  const experiment = EXPERIMENT_BY_SLUG["lunar-eclipse"];
  const reducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [phaseDeg, setPhaseDeg] = useState(-4.5);
  const [inclinationDeg, setInclinationDeg] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showShapeTest, setShowShapeTest] = useState(false);
  const [shapeTiltDeg, setShapeTiltDeg] = useState(60);
  const [showUmbra, setShowUmbra] = useState(true);
  const [showPenumbra, setShowPenumbra] = useState(true);
  const [showOrbit, setShowOrbit] = useState(true);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhaseDeg((prev) => {
        const next = prev + dt * 3.2;
        if (next >= 10) return -10;
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, reducedMotion]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setPhaseDeg(-4.5);
    setInclinationDeg(0);
    setShowShapeTest(false);
    setShapeTiltDeg(60);
    setShowUmbra(true);
    setShowPenumbra(true);
    setShowOrbit(true);
  }, []);

  const geometry = calculateLunarEclipseGeometry(phaseDeg, inclinationDeg);

  // Close-up Moon shadow geometry
  const crossW = 320;
  const crossH = 260;
  const crossCx = crossW / 2;
  const crossCy = crossH / 2;
  const pxPerUnit = 78;
  const phaseRad = phaseDeg * DEG_TO_RAD;
  const incRad = inclinationDeg * DEG_TO_RAD;
  const moonX = crossCx + 18 * Math.sin(phaseRad) * pxPerUnit;
  const moonY = crossCy - 18 * Math.sin(incRad) * Math.cos(phaseRad) * pxPerUnit;
  const moonR = geometry.moonRadiusUnits * pxPerUnit;
  const umbraR = geometry.umbraRadiusAtMoonUnits * pxPerUnit;
  const penumbraR = geometry.penumbraRadiusAtMoonUnits * pxPerUnit;

  const phaseText =
    geometry.phase === "total"
      ? "Total Lunar Eclipse! Earth's air bends red sunlight onto the Moon."
      : geometry.phase === "partial"
      ? "Partial Eclipse! Look at Earth's curved circular shadow edge."
      : geometry.phase === "penumbral"
      ? "Penumbral Eclipse — a soft outer shadow!"
      : "Full Moon — shining bright in sunlight!";

  const diskScaleY = Math.max(0.06, Math.cos(shapeTiltDeg * DEG_TO_RAD));

  return (
    <ExperimentShell
      experiment={experiment}
      math={LUNAR_ECLIPSE_MATH}
      liveMathResult={
        <p>
          Current phase: <strong>{geometry.phase}</strong> (
          {(geometry.umbraCoverageFraction * 100).toFixed(0)}% inside umbra).
        </p>
      }
    >
      <PlaygroundShell
        slug={experiment.slug}
        accentColor={experiment.accentColor}
        pastelBg={experiment.pastelBg}
        hintMessage={phaseText}
        discovered={geometry.phase === "total"}
        discoveryTitle={experiment.discoveryTitle}
        discoverySummary={experiment.discoverySummary}
        onReset={handleReset}
        darkCanvas
        exaggerationNotice="Sizes & distances compressed so Sun, Earth, and Moon fit together"
        topOverlay={
          <span className="font-display rounded-full bg-[#A78BFA] px-4 py-1 text-sm sm:text-base font-extrabold text-white shadow-sm capitalize">
            {geometry.phase === "none" ? "Full Moon" : `${geometry.phase} Eclipse`}
          </span>
        }
        visualization={
          <div className="grid h-full w-full grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10 bg-space">
            {/* Left: 3D Sun-Earth-Moon Scene */}
            <div className="lg:col-span-7 h-[280px] sm:h-[360px] lg:h-[440px]">
              {webglSupported ? (
                <Canvas dpr={[1, 2]} camera={{ position: [2.5, 6.2, 13.5], fov: 40 }}>
                  <Eclipse3DScene
                    phaseDeg={phaseDeg}
                    inclinationDeg={inclinationDeg}
                    showUmbra={showUmbra}
                    showPenumbra={showPenumbra}
                    showOrbit={showOrbit}
                  />
                </Canvas>
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-sm text-white/75">
                  3D view paused (WebGL off). Watch the live Moon close-up!
                </div>
              )}
            </div>

            {/* Right: Big Moon Close-Up OR Sphere vs Disk Shadow Test */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 bg-[#0B1726]">
              {showShapeTest ? (
                <div className="w-full space-y-2 text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-sunlight">
                    Flashlight Test (Tilt = {shapeTiltDeg}°)
                  </p>
                  <svg
                    viewBox="0 0 320 220"
                    className="w-full max-h-[260px]"
                    role="img"
                    aria-label="Sphere shadow stays circular while flat disk shadow turns oval"
                  >
                    <text x={80} y={24} textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">
                      Sphere
                    </text>
                    <circle cx={80} cy={110} r={44} fill="#050A12" stroke="#65C995" strokeWidth={2.5} />
                    <text x={80} y={185} textAnchor="middle" fill="#65C995" fontSize="11" fontWeight="700">
                      Always a circle
                    </text>

                    <text x={240} y={24} textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700">
                      Flat Disk
                    </text>
                    <ellipse
                      cx={240}
                      cy={110}
                      rx={44}
                      ry={44 * diskScaleY}
                      fill="#050A12"
                      stroke="#FF9566"
                      strokeWidth={2.5}
                    />
                    <text x={240} y={185} textAnchor="middle" fill="#FF9566" fontSize="11" fontWeight="700">
                      {shapeTiltDeg < 15 ? "Circle face-on" : "Squishes when tilted"}
                    </text>
                  </svg>
                  <Slider
                    label="Tilt sphere and disk"
                    accentColor="#FF9566"
                    min={0}
                    max={88}
                    step={1}
                    value={[shapeTiltDeg]}
                    onValueChange={([v]) => setShapeTiltDeg(v)}
                  />
                </div>
              ) : (
                <div className="w-full text-center space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/70">
                    Moon Close-Up
                  </p>
                  <svg
                    ref={svgRef}
                    viewBox={`0 0 ${crossW} ${crossH}`}
                    className="w-full max-h-[300px]"
                    role="img"
                    aria-label="Close-up view of the Moon moving through Earth's circular shadow"
                  >
                    <defs>
                      <clipPath id="moon-close-clip">
                        <circle cx={moonX} cy={moonY} r={moonR} />
                      </clipPath>
                    </defs>

                    {showPenumbra && (
                      <circle
                        cx={crossCx}
                        cy={crossCy}
                        r={penumbraR}
                        fill="rgba(160, 174, 192, 0.14)"
                        stroke="rgba(160, 174, 192, 0.35)"
                        strokeDasharray="4 4"
                      />
                    )}
                    {showUmbra && (
                      <circle
                        cx={crossCx}
                        cy={crossCy}
                        r={umbraR}
                        fill="rgba(4, 8, 15, 0.72)"
                        stroke="rgba(167, 139, 250, 0.6)"
                        strokeWidth={1.5}
                      />
                    )}

                    <circle cx={moonX} cy={moonY} r={moonR} fill="#F3F0E6" />
                    <g clipPath="url(#moon-close-clip)">
                      {showPenumbra && (
                        <circle
                          cx={crossCx}
                          cy={crossCy}
                          r={penumbraR}
                          fill="rgba(10, 15, 25, 0.3)"
                        />
                      )}
                      {showUmbra && (
                        <circle
                          cx={crossCx}
                          cy={crossCy}
                          r={umbraR}
                          fill={
                            geometry.phase === "total"
                              ? "rgba(200, 82, 51, 0.88)"
                              : "rgba(9, 14, 24, 0.9)"
                          }
                        />
                      )}
                    </g>
                    <circle
                      cx={moonX}
                      cy={moonY}
                      r={moonR}
                      fill="none"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth={1.5}
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        }
        primaryControls={
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-bold">
              <label htmlFor="moon-phase-slider">Move the Moon</label>
              <span className="text-primary">{phaseDeg.toFixed(1)}°</span>
            </div>
            <Slider
              id="moon-phase-slider"
              label="Moon orbital position"
              accentColor={experiment.accentColor}
              min={-10}
              max={10}
              step={0.2}
              value={[phaseDeg]}
              onValueChange={([v]) => {
                setIsPlaying(false);
                setPhaseDeg(v);
              }}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Animate eclipse</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant={showShapeTest ? "default" : "secondary"}
                size="sm"
                onClick={() => setShowShapeTest((s) => !s)}
              >
                {showShapeTest ? "Back to Moon view" : "Sphere vs. Flat Disk test"}
              </Button>
            </div>
          </div>
        }
        moreOptions={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs font-semibold">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Orbital tilt (5.1° real)</span>
                <span>{inclinationDeg.toFixed(1)}°</span>
              </div>
              <Slider
                label="Orbital tilt offset"
                min={-5.15}
                max={5.15}
                step={0.1}
                value={[inclinationDeg]}
                onValueChange={([v]) => setInclinationDeg(v)}
              />
            </div>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show dark umbra</span>
              <Switch checked={showUmbra} onCheckedChange={setShowUmbra} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show outer penumbra</span>
              <Switch checked={showPenumbra} onCheckedChange={setShowPenumbra} />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Show Moon orbit ring</span>
              <Switch checked={showOrbit} onCheckedChange={setShowOrbit} />
            </label>
          </div>
        }
      />
    </ExperimentShell>
  );
}
