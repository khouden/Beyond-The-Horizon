"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Pause, Play } from "lucide-react";
import { EarthGlobe3D } from "@/components/graphics/earth-globe-3d";

export function HomeHero() {
  const [autoRotate, setAutoRotate] = useState(true);
  const [showIndicators, setShowIndicators] = useState(true);

  return (
    <section className="relative border-b border-border bg-background">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-16">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 space-y-7">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
            An interactive scientific exhibition
          </p>

          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight text-foreground leading-[1.02]">
            Beyond the Horizon.
          </h1>

          <p className="prose-editorial text-base sm:text-lg text-muted">
            Why does the Earth look flat when we stand on it? Explore eight
            interactive scientific experiments and discover the remarkable
            evidence behind the shape of our world.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/experiments/earth-scale"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-[#1d4bc0]"
            >
              <span>Start exploring</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/experiments"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/40"
            >
              <span>View the evidence</span>
            </Link>
          </div>

          <p className="text-xs font-mono text-muted pt-2">
            Tagline: Discover the shape of our world · 8 interactive exhibits ·
            Real-time geometry
          </p>
        </div>

        {/* Right Interactive 3D Earth Column */}
        <div className="lg:col-span-7">
          <div className="relative h-[320px] sm:h-[460px] lg:h-[560px] w-full overflow-hidden rounded-lg border border-border bg-space">
            <EarthGlobe3D
              autoRotate={autoRotate}
              rotationSpeed={0.09}
              showAxis={showIndicators}
              showEquator={showIndicators}
              showGraticule
              sunDirection={[4.5, 1.8, 3.2]}
              ambientIntensity={0.28}
              cameraPosition={[0.4, 0.7, 3.6]}
              minDistance={2.2}
              maxDistance={5.8}
            />

            {/* Minimal, purposeful globe controls */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <span className="rounded bg-[#09131F]/80 px-2.5 py-1 font-mono text-[11px] text-white/75 border border-white/15">
                Drag to rotate · Scroll to zoom
              </span>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setShowIndicators((v) => !v)}
                  aria-pressed={showIndicators}
                  className="inline-flex h-9 items-center gap-1.5 rounded bg-[#09131F]/85 px-3 text-xs font-mono text-white border border-white/20 hover:border-white/45 cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-sunlight" aria-hidden="true" />
                  <span>{showIndicators ? "Hide Axis" : "Show Axis"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  aria-pressed={!autoRotate}
                  aria-label={
                    autoRotate ? "Pause Earth rotation" : "Resume Earth rotation"
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded bg-[#09131F]/85 px-3 text-xs font-mono text-white border border-white/20 hover:border-white/45 cursor-pointer"
                >
                  {autoRotate ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rotate</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
