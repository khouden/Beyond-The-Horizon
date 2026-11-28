"use client";

import React, { useMemo } from "react";
import { geoOrthographic, geoGraticule10, geoPath } from "d3-geo";
import { getLandGeoJson } from "@/lib/geography/world-data";

export interface GlobePin {
  id: string;
  label: string;
  lat: number;
  lon: number;
  color?: string;
}

interface Earth2DFallbackProps {
  centerLat?: number;
  centerLon?: number;
  pins?: GlobePin[];
  arcPoints?: { lat: number; lon: number }[];
  transparentBg?: boolean;
  caption?: string;
  width?: number;
  height?: number;
}

/**
 * Accessible 2D orthographic SVG projection fallback used when WebGL
 * is disabled or unavailable in the user's browser.
 */
export function Earth2DFallback({
  centerLat = 15,
  centerLon = 0,
  pins = [],
  arcPoints = [],
  transparentBg = false,
  caption = "2D Orthographic fallback (WebGL unavailable)",
  width = 560,
  height = 420,
}: Earth2DFallbackProps) {
  const { landPath, graticulePath, projectedPins, arcSvgPath } = useMemo(() => {
    const r = Math.min(width, height) * 0.42;
    const projection = geoOrthographic()
      .scale(r)
      .translate([width / 2, height / 2])
      .rotate([-centerLon, -centerLat])
      .clipAngle(90);

    const pathGen = geoPath(projection);
    const land = getLandGeoJson();
    const lp = pathGen(land) ?? "";
    const gp = pathGen(geoGraticule10()) ?? "";

    const pPins = pins
      .map((pin) => {
        const coords = projection([pin.lon, pin.lat]);
        if (!coords) return null;
        return { ...pin, x: coords[0], y: coords[1] };
      })
      .filter((p): p is GlobePin & { x: number; y: number } => p !== null);

    let aPath = "";
    if (arcPoints.length >= 2) {
      aPath =
        pathGen({
          type: "LineString",
          coordinates: arcPoints.map((pt) => [pt.lon, pt.lat]),
        }) ?? "";
    }

    return { landPath: lp, graticulePath: gp, projectedPins: pPins, arcSvgPath: aPath };
  }, [width, height, centerLat, centerLon, pins, arcPoints]);

  const r = Math.min(width, height) * 0.42;

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center p-4 ${
        transparentBg ? "bg-transparent text-foreground" : "bg-space text-white"
      }`}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full max-h-[420px] w-full"
        role="img"
        aria-label="2D orthographic projection of Earth"
      >
        <circle cx={width / 2} cy={height / 2} r={r} fill="#2866AD" />
        <path d={graticulePath} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={0.7} />
        <path d={landPath} fill="#74A68C" stroke="#55856B" strokeWidth={0.6} />
        <circle
          cx={width / 2}
          cy={height / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1.2}
        />
        {arcSvgPath && (
          <path
            d={arcSvgPath}
            fill="none"
            stroke="#D97745"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        )}
        {projectedPins.map((pin) => (
          <g key={pin.id} transform={`translate(${pin.x}, ${pin.y})`}>
            <circle r={4.5} fill={pin.color ?? "#E9B949"} stroke="#09131F" strokeWidth={1.2} />
            <text
              x={8}
              y={3}
              fill="#FFFFFF"
              fontSize="11"
              fontFamily="var(--font-mono)"
            >
              {pin.label}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-2 text-xs font-mono text-white/70">{caption}</p>
    </div>
  );
}
