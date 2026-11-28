import React from "react";
import { DEG_TO_RAD } from "@/lib/science/constants";

interface AngleMarkerProps {
  cx: number;
  cy: number;
  radius: number;
  startAngleDeg: number;
  endAngleDeg: number;
  color?: string;
  label?: string;
  labelRadiusOffset?: number;
}

/**
 * Draws an SVG angle arc using standard SVG screen angles (0° = +X right, 90° = +Y down).
 */
export function AngleMarker({
  cx,
  cy,
  radius,
  startAngleDeg,
  endAngleDeg,
  color = "#D97745",
  label,
  labelRadiusOffset = 16,
}: AngleMarkerProps) {
  const sweep = endAngleDeg - startAngleDeg;
  if (Math.abs(sweep) < 0.2) return null;

  const startRad = startAngleDeg * DEG_TO_RAD;
  const endRad = endAngleDeg * DEG_TO_RAD;

  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);

  const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  const midRad = ((startAngleDeg + endAngleDeg) / 2) * DEG_TO_RAD;
  const lx = cx + (radius + labelRadiusOffset) * Math.cos(midRad);
  const ly = cy + (radius + labelRadiusOffset) * Math.sin(midRad);

  return (
    <g>
      <path
        d={`M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${x2} ${y2} Z`}
        fill={color}
        fillOpacity={0.12}
      />
      <path
        d={`M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
      />
      {label && (
        <text
          x={lx}
          y={ly}
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontSize="11"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {label}
        </text>
      )}
    </g>
  );
}
