"use client";

import React, { Component, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  createEarthTextureCanvas,
  latLonToThreeCoords,
} from "@/lib/geography/world-data";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useVisibility } from "@/hooks/use-visibility";
import { useWebGLSupport } from "@/hooks/use-webgl-support";
import { Earth2DFallback, type GlobePin } from "./../simulation/simulation-fallback";

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export interface EarthGlobe3DProps {
  autoRotate?: boolean;
  rotationSpeed?: number;
  showAxis?: boolean;
  showEquator?: boolean;
  showGraticule?: boolean;
  showStars?: boolean;
  showOrbitingSatellite?: boolean;
  transparentBg?: boolean;
  sunDirection?: [number, number, number];
  /** Ambient fill light intensity (0.12 for dramatic terminator, 0.7 for daytime geography) */
  ambientIntensity?: number;
  pins?: GlobePin[];
  arcPoints?: { lat: number; lon: number }[];
  animatedMarker?: { lat: number; lon: number; altitude?: number } | null;
  cameraPosition?: [number, number, number];
  enableZoom?: boolean;
  minDistance?: number;
  maxDistance?: number;
  fallbackCenterLat?: number;
  fallbackCenterLon?: number;
  onSelectLatLon?: (lat: number, lon: number) => void;
  className?: string;
}

function GlobePinLabel({
  label,
  position = [0, 0.085, 0],
}: {
  label: string;
  position?: [number, number, number];
}) {
  const { texture, aspect } = useMemo(() => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const fontSize = 24;
    const padX = 18;
    const height = 46;
    let width = 180;

    if (ctx) {
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      width = Math.max(96, Math.ceil(ctx.measureText(label).width + padX * 2));
    }

    canvas.width = width;
    canvas.height = height;

    if (ctx) {
      ctx.fillStyle = "rgba(9, 19, 31, 0.88)";
      ctx.beginPath();
      ctx.roundRect(1, 1, width - 2, height - 2, 8);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, width / 2, height / 2 + 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return { texture: tex, aspect: width / height };
  }, [label]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const spriteHeight = 0.095;
  return (
    <sprite
      position={position}
      scale={[spriteHeight * aspect, spriteHeight, 1]}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
      />
    </sprite>
  );
}

function EarthSceneContent({
  autoRotate = false,
  rotationSpeed = 0.08,
  showAxis = false,
  showEquator = false,
  showGraticule = true,
  showStars = false,
  showOrbitingSatellite = false,
  sunDirection = [5, 2, 4],
  ambientIntensity = 0.35,
  pins = [],
  arcPoints = [],
  animatedMarker = null,
  enableZoom = false,
  minDistance = 2.1,
  maxDistance = 6.2,
  isVisible = true,
  reducedMotion = false,
  onSelectLatLon,
}: EarthGlobe3DProps & { isVisible: boolean; reducedMotion: boolean }) {
  const globeGroupRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);
  const radius = 1.4;

  const starPositions = useMemo(() => {
    if (!showStars) return null;
    const count = 160;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spherical distribution
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 43758.5453;
      const u = a - Math.floor(a);
      const v = b - Math.floor(b);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 9.5;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, [showStars]);

  const earthTexture = useMemo(() => {
    const canvas = createEarthTextureCanvas({
      width: 1536,
      height: 768,
      showGraticule,
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [showGraticule]);

  useEffect(() => {
    return () => {
      earthTexture.dispose();
    };
  }, [earthTexture]);

  useFrame((state, delta) => {
    if (globeGroupRef.current && autoRotate && isVisible && !reducedMotion) {
      globeGroupRef.current.rotation.y += delta * rotationSpeed;
    }
    if (satRef.current && autoRotate && isVisible && !reducedMotion) {
      satRef.current.rotation.y = state.clock.getElapsedTime() * 0.45;
    }
  });

  const equatorPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push([
        (radius + 0.012) * Math.cos(a),
        0,
        (radius + 0.012) * Math.sin(a),
      ]);
    }
    return pts;
  }, []);

  const arc3DPoints = useMemo(() => {
    if (arcPoints.length < 2) return null;
    return arcPoints.map((pt) => latLonToThreeCoords(pt.lat, pt.lon, radius + 0.02));
  }, [arcPoints]);

  return (
    <>
      <ambientLight intensity={ambientIntensity} color="#d6e4f5" />
      <directionalLight
        position={[
          sunDirection[0] * 6,
          sunDirection[1] * 6,
          sunDirection[2] * 6,
        ]}
        intensity={2.4}
        color="#fff6df"
      />
      <directionalLight position={[-4, -2, -4]} intensity={0.18} color="#2b4b75" />

      {starPositions && (
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[starPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial color="#FFFFFF" size={0.075} sizeAttenuation transparent opacity={0.75} />
        </points>
      )}

      {showOrbitingSatellite && (
        <group ref={satRef} rotation={[0.35, 0, 0.25]}>
          <mesh position={[1.82, 0, 0]}>
            <sphereGeometry args={[0.048, 16, 16]} />
            <meshBasicMaterial color="#FFD166" />
          </mesh>
        </group>
      )}

      <group ref={globeGroupRef}>
        <mesh
          onClick={(e) => {
            if (!onSelectLatLon) return;
            e.stopPropagation();
            const localPt = globeGroupRef.current
              ? globeGroupRef.current.worldToLocal(e.point.clone())
              : e.point;
            const r = localPt.length() || 1;
            const lat = (Math.asin(localPt.y / r) * 180) / Math.PI;
            const lon = (Math.atan2(-localPt.z, localPt.x) * 180) / Math.PI;
            onSelectLatLon(lat, lon);
          }}
        >
          <sphereGeometry args={[radius, 64, 48]} />
          <meshStandardMaterial
            map={earthTexture}
            roughness={0.82}
            metalness={0.05}
          />
        </mesh>

        {/* Subtle atmospheric limb halo */}
        <mesh scale={1.032}>
          <sphereGeometry args={[radius, 48, 32]} />
          <meshBasicMaterial
            color="#6ea8e5"
            transparent
            opacity={0.11}
            side={THREE.BackSide}
          />
        </mesh>

        {showAxis && (
          <Line
            points={[
              [0, -radius * 1.28, 0],
              [0, radius * 1.28, 0],
            ]}
            color="#E9B949"
            lineWidth={1.6}
            dashed
            dashSize={0.08}
            gapSize={0.05}
          />
        )}

        {showEquator && (
          <Line
            points={equatorPoints}
            color="#D97745"
            lineWidth={1.5}
            transparent
            opacity={0.85}
          />
        )}

        {arc3DPoints && (
          <Line points={arc3DPoints} color="#D97745" lineWidth={2.5} />
        )}

        {pins.map((pin) => {
          const pos = latLonToThreeCoords(pin.lat, pin.lon, radius + 0.02);
          const unit = latLonToThreeCoords(pin.lat, pin.lon, 1);
          const labelOffset: [number, number, number] = [
            unit[0] * 0.14,
            unit[1] * 0.14,
            unit[2] * 0.14,
          ];
          return (
            <group key={pin.id} position={pos}>
              <mesh>
                <sphereGeometry args={[0.036, 16, 16]} />
                <meshBasicMaterial color={pin.color ?? "#E9B949"} />
              </mesh>
              <GlobePinLabel label={pin.label} position={labelOffset} />
            </group>
          );
        })}

        {animatedMarker && (
          <mesh
            position={latLonToThreeCoords(
              animatedMarker.lat,
              animatedMarker.lon,
              radius + 0.04 + (animatedMarker.altitude ?? 0)
            )}
          >
            <sphereGeometry args={[0.048, 16, 16]} />
            <meshBasicMaterial color="#EF4444" />
          </mesh>
        )}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={enableZoom}
        minDistance={minDistance}
        maxDistance={maxDistance}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
      />
    </>
  );
}

export function EarthGlobe3D(props: EarthGlobe3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isVisible = useVisibility(containerRef);
  const reducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const fallback = (
    <Earth2DFallback
      centerLat={props.fallbackCenterLat ?? 18}
      centerLon={props.fallbackCenterLon ?? -10}
      pins={props.pins}
      arcPoints={props.arcPoints}
      transparentBg={props.transparentBg}
      caption="Interactive 2D Orthographic Projection (WebGL fallback)"
    />
  );

  return (
    <div
      ref={containerRef}
      className={
        props.className ??
        `relative h-full w-full min-h-[340px] ${
          props.transparentBg ? "bg-transparent" : "bg-space"
        }`
      }
    >
      {webglSupported === false ? (
        fallback
      ) : webglSupported === null ? (
        <div
          className={`flex h-full w-full items-center justify-center text-xs font-mono ${
            props.transparentBg
              ? "bg-transparent text-muted"
              : "bg-space text-white/70"
          }`}
        >
          Initializing 3D globe…
        </div>
      ) : (
        <WebGLErrorBoundary fallback={fallback}>
          <Canvas
            dpr={[1, 2]}
            camera={{
              position: props.cameraPosition ?? [0.35, 0.75, 4.85],
              fov: 40,
            }}
            gl={{
              antialias: true,
              alpha: Boolean(props.transparentBg),
              powerPreference: "high-performance",
            }}
            style={props.transparentBg ? { background: "transparent" } : undefined}
          >
            <EarthSceneContent
              {...props}
              isVisible={isVisible}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
