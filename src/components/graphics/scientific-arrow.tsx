import React from "react";

interface ScientificArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  label?: string;
  labelDx?: number;
  labelDy?: number;
  headSize?: number;
}

export function ScientificArrow({
  x1,
  y1,
  x2,
  y2,
  color = "#D97745",
  strokeWidth = 2,
  dashed = false,
  label,
  labelDx = 6,
  labelDy = -6,
  headSize = 8,
}: ScientificArrowProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return null;

  const ux = dx / len;
  const uy = dy / len;
  const tipX = x2;
  const tipY = y2;
  const baseX = x2 - ux * headSize;
  const baseY = y2 - uy * headSize;
  const px = -uy * (headSize * 0.48);
  const py = ux * (headSize * 0.48);

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? "5 4" : undefined}
        strokeLinecap="round"
      />
      <polygon
        points={`${tipX},${tipY} ${baseX + px},${baseY + py} ${baseX - px},${baseY - py}`}
        fill={color}
      />
      {label && (
        <text
          x={midX + labelDx}
          y={midY + labelDy}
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
