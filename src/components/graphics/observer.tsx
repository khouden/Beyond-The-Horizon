import React from "react";

interface ObserverFigureProps {
  x?: number;
  y?: number;
  height?: number;
  rotationDeg?: number;
  color?: string;
}

/**
 * Clean geometric human observer silhouette with feet anchored at (x, y),
 * extending upward (-y) by `height` SVG units before rotation.
 */
export function ObserverFigure({
  x = 0,
  y = 0,
  height = 24,
  rotationDeg = 0,
  color = "#171C21",
}: ObserverFigureProps) {
  const scale = height / 24;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}>
      {/* Head */}
      <circle cx={0} cy={-21} r={2.6} fill={color} />
      {/* Torso */}
      <path
        d="M -2.4 -17.5 L 2.4 -17.5 L 2.9 -8.5 L -2.9 -8.5 Z"
        fill={color}
      />
      {/* Legs */}
      <line x1={-1.3} y1={-8.5} x2={-1.6} y2={0} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <line x1={1.3} y1={-8.5} x2={1.6} y2={0} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      {/* Arms */}
      <line x1={-2.5} y1={-16.5} x2={-4.1} y2={-10} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <line x1={2.5} y1={-16.5} x2={4.1} y2={-10} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </g>
  );
}
