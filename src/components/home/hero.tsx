"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { EarthGlobe3D } from "@/components/graphics/earth-globe-3d";

export function HomeHero() {
  const [autoRotate, setAutoRotate] = useState(true);

  return (
    <section className="relative overflow-hidden bg-background">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1320px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-12">
        {/* Left Playful Hero Copy */}
        <div className="lg:col-span-5 space-y-6">
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[80px] font-extrabold tracking-tight text-foreground leading-[1.01]">
            Is Earth really round?
          </h1>

          <p className="text-2xl sm:text-3xl font-bold text-primary font-display">
            Let&apos;s find out.
          </p>

          <div className="pt-2">
            <Link
              href="/experiments/earth-scale"
              className="inline-flex h-14 items-center gap-2.5 rounded-full bg-primary px-8 text-lg font-bold text-white shadow-[0_5px_0_0_#2c56c8] transition-all hover:bg-[#3666e8] active:translate-y-0.5 active:shadow-none"
            >
              <span>Start exploring</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right Interactive 3D Earth Playground */}
        <div className="lg:col-span-7">
          <div className="relative h-[340px] sm:h-[460px] lg:h-[540px] w-full overflow-hidden rounded-[2rem] bg-space shadow-[0_20px_50px_-15px_rgba(15,28,46,0.3)]">
            <EarthGlobe3D
              autoRotate={autoRotate}
              rotationSpeed={0.12}
              showGraticule={false}
              showStars
              showOrbitingSatellite
              sunDirection={[4.5, 1.8, 3.2]}
              ambientIntensity={0.34}
              cameraPosition={[0.4, 0.7, 3.55]}
              minDistance={2.2}
              maxDistance={5.8}
            />

            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-xs">
                Spin Earth with your finger or mouse
              </span>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-pressed={!autoRotate}
                aria-label={
                  autoRotate ? "Pause Earth rotation" : "Resume Earth rotation"
                }
                className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-xs font-bold text-white hover:bg-white/25 cursor-pointer"
              >
                {autoRotate ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Spin</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
