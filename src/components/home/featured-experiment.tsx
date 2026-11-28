"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { ObserverFigure } from "@/components/graphics/observer";
import { EARTH_MEAN_RADIUS_M } from "@/lib/science/constants";
import { calculateTangentDrop } from "@/lib/science/geometry";
import { formatLengthSI } from "@/lib/science/units";

const PREVIEW_STAGES = [
  { label: "Earth", widthM: 12_742_000 },
  { label: "Region", widthM: 500_000 },
  { label: "Landscape", widthM: 5_000 },
  { label: "Human", widthM: 5 },
];

export function FeaturedExperiment() {
  const [logWidth, setLogWidth] = useState(Math.log10(500_000));
  const viewWidthM = Math.pow(10, logWidth);
  const pxPerMeter = 560 / viewWidthM;
  const radiusPx = EARTH_MEAN_RADIUS_M * pxPerMeter;
  const isFullPlanet = radiusPx <= 115;
  const surfaceY = isFullPlanet ? 140 - radiusPx : 175;
  const edgeDropM = calculateTangentDrop(
    Math.min(viewWidthM / 2, EARTH_MEAN_RADIUS_M)
  );

  // Build local curved path
  const pathD = (() => {
    if (radiusPx <= 900) return null;
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const sx = (i / 80) * 560;
      const dxM = (sx - 280) / pxPerMeter;
      const dropM = calculateTangentDrop(dxM);
      pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${(surfaceY + dropM * pxPerMeter).toFixed(1)}`);
    }
    pts.push("L 560 320 L 0 320 Z");
    return pts.join(" ");
  })();

  const humanPx = 1.7 * pxPerMeter;

  return (
    <section
      aria-labelledby="featured-exp-heading"
      className="py-20 lg:py-28 border-b border-border bg-background"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">
              Featured Exhibit · 01
            </p>
            <h2
              id="featured-exp-heading"
              className="font-serif text-3xl sm:text-5xl text-foreground leading-[1.08]"
            >
              Zoom from a planet to a person.
            </h2>
            <p className="prose-editorial text-base text-muted">
              Drag the scale slider from Earth&apos;s 12,742 km diameter down to a
              5 m frame. Watch how a curved planetary arc becomes
              mathematically indistinguishable from a flat line at human scale.
            </p>

            <div className="space-y-3 rounded-md border border-border bg-surface p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  Earth → Region → Landscape → Human
                </span>
                <span className="font-mono text-primary font-semibold">
                  {formatLengthSI(viewWidthM, viewWidthM >= 1000 ? 0 : 1)}
                </span>
              </div>
              <Slider
                label="Preview scale width"
                min={Math.log10(5)}
                max={Math.log10(14_000_000)}
                step={0.02}
                value={[logWidth]}
                onValueChange={([v]) => setLogWidth(v)}
              />
              <div className="grid grid-cols-4 gap-1.5">
                {PREVIEW_STAGES.map((stage) => (
                  <button
                    key={stage.label}
                    type="button"
                    onClick={() => setLogWidth(Math.log10(stage.widthM))}
                    className={`rounded border px-2 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      Math.abs(Math.log10(stage.widthM) - logWidth) < 0.35
                        ? "border-primary bg-[#EFF4FD] text-primary"
                        : "border-border bg-background text-foreground hover:border-foreground/30"
                    }`}
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
              <p className="font-mono text-xs text-muted pt-1">
                Edge drop below tangent line:{" "}
                <strong className="text-foreground">
                  {formatLengthSI(edgeDropM, 3)}
                </strong>
              </p>
            </div>

            <Link
              href="/experiments/earth-scale"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline pt-1"
            >
              <span>Open full Earth Scale experiment</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-lg border border-border bg-space">
              <svg
                viewBox="0 0 560 300"
                className="w-full h-auto"
                role="img"
                aria-label={`Interactive Earth curvature preview at ${formatLengthSI(viewWidthM)}`}
              >
                {radiusPx <= 900 ? (
                  <>
                    <circle
                      cx={280}
                      cy={surfaceY + radiusPx}
                      r={radiusPx}
                      fill="#2866AD"
                    />
                    <circle
                      cx={280}
                      cy={surfaceY + radiusPx}
                      r={Math.max(1, radiusPx - 2)}
                      fill="none"
                      stroke="#74A68C"
                      strokeWidth={Math.min(7, Math.max(2.5, radiusPx * 0.04))}
                    />
                  </>
                ) : (
                  pathD && (
                    <>
                      <path d={pathD} fill="#2866AD" />
                      <path
                        d={pathD.replace(/ L 560 320 L 0 320 Z$/, "")}
                        fill="none"
                        stroke="#74A68C"
                        strokeWidth={5}
                      />
                    </>
                  )
                )}

                <line
                  x1={0}
                  y1={surfaceY}
                  x2={560}
                  y2={surfaceY}
                  stroke="#D97745"
                  strokeWidth={1.6}
                  strokeDasharray="6 4"
                />

                {humanPx >= 5 ? (
                  <ObserverFigure
                    x={280}
                    y={surfaceY}
                    height={Math.min(130, humanPx)}
                    color="#FFFFFF"
                  />
                ) : (
                  <circle cx={280} cy={surfaceY} r={4} fill="#E9B949" />
                )}

                <text
                  x={18}
                  y={26}
                  fill="#FFFFFF"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  Frame width: {formatLengthSI(viewWidthM, 1)}
                </text>
                <text
                  x={18}
                  y={44}
                  fill="#D97745"
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                >
                  Dashed line: flat tangent · Drop at edge: {formatLengthSI(edgeDropM, 3)}
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
