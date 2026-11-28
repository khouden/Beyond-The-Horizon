"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

const METHOD_STAGES = [
  {
    id: "observe",
    step: "01",
    label: "Observe",
    title: "Start with what we actually see",
    description:
      "Notice everyday phenomena carefully: ships disappearing hull-first, shadows changing angle with latitude, or different constellations appearing as you travel north or south.",
    example: "Example: Polaris sits higher in London (51.5°) than in Agadir (30.4°).",
  },
  {
    id: "predict",
    step: "02",
    label: "Predict",
    title: "Form a quantitative model",
    description:
      "A scientific model is only useful if it predicts exact numbers before we check them—such as how many meters of a hull disappear at 20 km or how long a noon shadow should be.",
    example: "Example: h = R[sec(θ − α) − 1] predicts 18.5 m hidden at 20 km.",
  },
  {
    id: "experiment",
    step: "03",
    label: "Experiment",
    title: "Vary one parameter at a time",
    description:
      "Climb to a higher cliff, travel to a different latitude, or rotate a sphere versus a flat disk in front of a light source to see how the outcome changes.",
    example: "Example: Raising eye height from 1.7 m to 20 m pushes the horizon from 4.65 km to 16.0 km.",
  },
  {
    id: "measure",
    step: "04",
    label: "Measure",
    title: "Record angles, times, and distances",
    description:
      "Replace vague impressions with repeatable SI measurements: angles in degrees, distances in kilometers, and illumination timings in UTC.",
    example: "Example: Measuring 7.2° shadow separation across 800 km yields R ≈ 6,366 km.",
  },
  {
    id: "compare",
    step: "05",
    label: "Compare",
    title: "Cross-check independent lines of evidence",
    description:
      "True physical shape must agree across unrelated phenomena simultaneously—horizons, solar shadows, eclipses, star altitudes, flight routes, and gravity.",
    example: "Example: All eight exhibits converge on the same ~6,371 km radius.",
  },
];

export function ScientificMethodSection() {
  const [activeId, setActiveId] = useState("observe");
  const current =
    METHOD_STAGES.find((s) => s.id === activeId) ?? METHOD_STAGES[0];

  return (
    <section
      aria-labelledby="method-heading"
      className="py-20 lg:py-28 border-b border-border bg-background"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            How Science Works
          </p>
          <h2
            id="method-heading"
            className="font-serif text-3xl sm:text-5xl text-foreground"
          >
            Models must agree with observations.
          </h2>
          <p className="prose-editorial text-base text-muted">
            Select any stage below to see how every experiment in this museum
            connects physical observation to mathematical prediction.
          </p>
        </div>

        {/* Interactive Pipeline Bar */}
        <div
          role="tablist"
          aria-label="Stages of the scientific method"
          className="grid grid-cols-2 gap-3 sm:grid-cols-5"
        >
          {METHOD_STAGES.map((stage, i) => {
            const active = stage.id === activeId;
            return (
              <button
                key={stage.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveId(stage.id)}
                className={cn(
                  "relative flex flex-col items-start rounded-md border p-4 text-left transition-colors cursor-pointer",
                  active
                    ? "border-primary bg-surface shadow-xs"
                    : "border-border bg-surface/60 hover:border-foreground/30"
                )}
              >
                <span className="font-mono text-xs text-primary font-semibold">
                  {stage.step}
                </span>
                <span className="mt-1 font-serif text-xl text-foreground">
                  {stage.label}
                </span>
                {i < METHOD_STAGES.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 text-muted font-mono text-xs bg-background px-0.5"
                  >
                    →
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          className="rounded-lg border border-border bg-surface p-6 sm:p-8 grid grid-cols-1 gap-6 md:grid-cols-12 items-center"
        >
          <div className="md:col-span-7 space-y-2">
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              Stage {current.step} · {current.label}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-foreground">
              {current.title}
            </h3>
            <p className="prose-editorial text-sm sm:text-base text-muted">
              {current.description}
            </p>
          </div>
          <div className="md:col-span-5 rounded-md border border-border bg-background p-4 font-mono text-xs sm:text-sm text-foreground leading-relaxed">
            {current.example}
          </div>
        </div>
      </div>
    </section>
  );
}
