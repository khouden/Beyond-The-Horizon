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
  { label: "Human", widthM: 5 },
  { label: "City", widthM: 5_000 },
  { label: "Country", widthM: 500_000 },
  { label: "Earth", widthM: 24_500_000 },
];

export function FeaturedExperiment() {
  const [logWidth, setLogWidth] = useState(Math.log10(5));
  const viewWidthM = Math.pow(10, logWidth);
  const pxPerMeter = 560 / viewWidthM;
  const radiusPx = EARTH_MEAN_RADIUS_M * pxPerMeter;
  const isFullPlanet = radiusPx <= 135;
  const surfaceY = isFullPlanet ? 145 - radiusPx : 225;

  const pathD = (() => {
    if (radiusPx <= 900) return null;
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const sx = (i / 80) * 560;
      const dxM = (sx - 280) / pxPerMeter;
      const dropM = calculateTangentDrop(dxM);
      pts.push(
        `${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${(surfaceY + dropM * pxPerMeter).toFixed(1)}`
      );
    }
    pts.push("L 560 320 L 0 320 Z");
    return pts.join(" ");
  })();

  const humanPx = 1.7 * pxPerMeter;
  const reactionText =
    viewWidthM > 6_000_000
      ? "Whoa — that's the whole planet!"
      : viewWidthM > 200_000
      ? "Look! Earth is curving away!"
      : viewWidthM > 1_000
      ? "Zooming out over a whole city..."
      : "Looks flat down here! Zoom out to see Earth's curve.";

  return (
    <section
      aria-labelledby="featured-exp-heading"
      className="bg-secondary-bg/70 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h2
              id="featured-exp-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-foreground"
            >
              How close can you get?
            </h2>
            <p className="text-base sm:text-lg font-medium text-muted">
              Start at human size and slide out to see Earth&apos;s curve.
            </p>
          </div>
          <Link
            href="/experiments/earth-scale"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <span>Open full Earth is HUGE!</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl bg-surface shadow-[0_12px_36px_-10px_rgba(32,43,60,0.12)] border border-border/70">
          <div className="relative bg-space">
            <svg
              viewBox="0 0 560 280"
              className="w-full h-auto max-h-[340px]"
              role="img"
              aria-label={`Zoom preview at ${formatLengthSI(viewWidthM)}`}
            >
              {radiusPx <= 900 ? (
                <>
                  <circle
                    cx={280}
                    cy={surfaceY + radiusPx}
                    r={radiusPx}
                    fill="#56B5E9"
                  />
                  <circle
                    cx={280}
                    cy={surfaceY + radiusPx}
                    r={Math.max(1, radiusPx - 2)}
                    fill="none"
                    stroke="#65C995"
                    strokeWidth={Math.min(8, Math.max(3, radiusPx * 0.045))}
                  />
                </>
              ) : (
                pathD && (
                  <>
                    <path d={pathD} fill="#56B5E9" />
                    <path
                      d={pathD.replace(/ L 560 320 L 0 320 Z$/, "")}
                      fill="none"
                      stroke="#65C995"
                      strokeWidth={6}
                    />
                  </>
                )
              )}

              <line
                x1={0}
                y1={surfaceY}
                x2={560}
                y2={surfaceY}
                stroke="#FF9566"
                strokeWidth={2}
                strokeDasharray="7 5"
              />

              {humanPx >= 5 ? (
                <ObserverFigure
                  x={280}
                  y={surfaceY}
                  height={Math.min(140, humanPx)}
                  color="#FFFFFF"
                />
              ) : (
                <circle cx={280} cy={surfaceY} r={5} fill="#FFD166" />
              )}
            </svg>

            <div className="absolute top-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                {reactionText}
              </span>
              <span className="font-display rounded-full bg-primary px-4 py-1 text-sm font-bold text-white">
                {formatLengthSI(viewWidthM, viewWidthM >= 1000 ? 0 : 1)} wide
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <Slider
              label="Zoom into Earth"
              min={Math.log10(5)}
              max={Math.log10(24_500_000)}
              step={0.02}
              value={[logWidth]}
              onValueChange={([v]) => setLogWidth(v)}
            />
            <div className="flex flex-wrap items-center gap-2">
              {PREVIEW_STAGES.map((stage) => {
                const active =
                  Math.abs(Math.log10(stage.widthM) - logWidth) < 0.4;
                return (
                  <button
                    key={stage.label}
                    type="button"
                    onClick={() => setLogWidth(Math.log10(stage.widthM))}
                    className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? "bg-primary text-white shadow-xs"
                        : "bg-background text-foreground hover:bg-secondary-bg"
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
