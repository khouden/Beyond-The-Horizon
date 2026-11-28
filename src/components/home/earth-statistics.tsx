"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface StatSpec {
  label: string;
  targetValue: number;
  unit: string;
  prefix: string;
  note: string;
}

const EARTH_STATS: StatSpec[] = [
  {
    label: "Mean Radius",
    prefix: "≈ ",
    targetValue: 6371,
    unit: "km",
    note: "Spherical approximation (equatorial 6,378 km, polar 6,357 km)",
  },
  {
    label: "Equatorial Diameter",
    prefix: "≈ ",
    targetValue: 12756,
    unit: "km",
    note: "Slightly wider than polar diameter (~12,714 km) due to rotation",
  },
  {
    label: "Equatorial Circumference",
    prefix: "≈ ",
    targetValue: 40075,
    unit: "km",
    note: "Meridional circumference is ~40,008 km",
  },
  {
    label: "Mean Solar Day",
    prefix: "≈ ",
    targetValue: 24,
    unit: "hours",
    note: "86,400 SI seconds (sidereal rotation ~23h 56m 4s)",
  },
];

export function EarthStatistics() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (reducedMotion) return;

    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const start = performance.now();
          const duration = 700;
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setProgress(eased);
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="earth-numbers-heading"
      className="border-b border-border bg-surface py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">
              Planetary Scale · Oblate Spheroid
            </p>
            <h2
              id="earth-numbers-heading"
              className="font-serif text-3xl sm:text-4xl text-foreground"
            >
              Earth in numbers
            </h2>
          </div>
          <p className="text-xs font-mono text-muted max-w-md">
            Values marked ≈ are rounded planetary figures; Earth is an oblate
            spheroid slightly flattened at the poles by ~0.335%.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EARTH_STATS.map((stat) => {
            const displayed = Math.round(stat.targetValue * progress).toLocaleString(
              "en-US"
            );
            return (
              <div
                key={stat.label}
                className="border-t-2 border-foreground/80 pt-5 space-y-2"
              >
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  {stat.label}
                </p>
                <p className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                  <span className="text-muted font-normal">{stat.prefix}</span>
                  {displayed}{" "}
                  <span className="text-lg font-normal text-muted">
                    {stat.unit}
                  </span>
                </p>
                <p className="text-xs leading-relaxed text-muted">{stat.note}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
