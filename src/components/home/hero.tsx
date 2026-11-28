"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { EarthGlobe3D } from "@/components/graphics/earth-globe-3d";

const HERO_STARS = [
  { cx: "5%", cy: "14%", r: 1.3, o: 0.7 },
  { cx: "12%", cy: "36%", r: 1.0, o: 0.45 },
  { cx: "19%", cy: "78%", r: 1.4, o: 0.65 },
  { cx: "28%", cy: "22%", r: 0.9, o: 0.5 },
  { cx: "36%", cy: "62%", r: 1.2, o: 0.45 },
  { cx: "44%", cy: "16%", r: 1.5, o: 0.8 },
  { cx: "49%", cy: "82%", r: 1.1, o: 0.55 },
  { cx: "56%", cy: "28%", r: 1.0, o: 0.6 },
  { cx: "64%", cy: "12%", r: 1.4, o: 0.75 },
  { cx: "72%", cy: "86%", r: 1.2, o: 0.6 },
  { cx: "84%", cy: "18%", r: 1.3, o: 0.7 },
  { cx: "91%", cy: "42%", r: 1.0, o: 0.5 },
  { cx: "94%", cy: "74%", r: 1.5, o: 0.8 },
  { cx: "38%", cy: "44%", r: 0.9, o: 0.35 },
  { cx: "80%", cy: "90%", r: 1.1, o: 0.5 },
];

export function HomeHero() {
  const [autoRotate, setAutoRotate] = useState(true);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#0F1C2E] via-[#112136] to-[#152842] text-white">
      {/* Subtle space starfield across entire hero */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {HERO_STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.cx}
            cy={s.cy}
            r={s.r}
            fill={i % 4 === 0 ? "#FFD166" : "#FFFFFF"}
            opacity={s.o}
          />
        ))}
      </svg>

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1320px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-12">
        {/* Left Playful Hero Copy */}
        <div className="lg:col-span-5 space-y-6">
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[80px] font-extrabold tracking-tight text-white leading-[1.01]">
            Is Earth really round?
          </h1>

          <p className="text-2xl sm:text-3xl font-bold text-[#FFD166] font-display">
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

        {/* Right Cardless Interactive 3D Earth */}
        <div className="lg:col-span-7">
          <div className="relative h-[360px] sm:h-[460px] lg:h-[540px] w-full">
            <EarthGlobe3D
              autoRotate={autoRotate}
              rotationSpeed={0.12}
              showGraticule={false}
              transparentBg
              enableZoom={false}
              sunDirection={[4.5, 1.8, 3.2]}
              ambientIntensity={0.34}
              cameraPosition={[0.45, 0.75, 4.75]}
            />

            <div className="pointer-events-none absolute bottom-2 right-2 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-pressed={!autoRotate}
                aria-label={
                  autoRotate ? "Pause Earth rotation" : "Resume Earth rotation"
                }
                className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-4 text-xs font-bold text-white hover:bg-white/25 cursor-pointer backdrop-blur-xs"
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
