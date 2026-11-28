"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { EXPERIMENTS } from "@/data/experiments";
import { ExperimentIllustration } from "@/components/experiments/experiment-illustration";
import { useExplorationStore } from "@/stores/exploration-store";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const emptySub = () => () => {};

export function ExperimentCollection() {
  const exploredSlugs = useExplorationStore((s) => s.exploredSlugs);
  const reducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(
    emptySub,
    () => true,
    () => false
  );
  const explored = mounted ? exploredSlugs : [];

  return (
    <section
      aria-labelledby="collection-heading"
      className="py-16 lg:py-24 bg-background"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="collection-heading"
            className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground"
          >
            Let&apos;s experiment!
          </h2>

          {explored.length > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary-bg px-4 py-2 text-sm font-bold text-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {explored.length} of {EXPERIMENTS.length} experiments explored!
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERIMENTS.map((exp, idx) => {
            const isDone = explored.includes(exp.slug);
            return (
              <motion.div
                key={exp.slug}
                whileHover={reducedMotion ? undefined : { y: -5 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                className="h-full"
              >
                <Link
                  href={`/experiments/${exp.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-transparent bg-surface shadow-[0_8px_24px_-8px_rgba(32,43,60,0.1)] transition-all hover:shadow-[0_16px_36px_-10px_rgba(32,43,60,0.16)]"
                  style={{ borderColor: `${exp.accentColor}28` }}
                >
                  <div
                    className="relative overflow-hidden p-3 pb-0"
                    style={{ backgroundColor: exp.pastelBg }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="inline-flex h-7 items-center rounded-full px-3 text-xs font-extrabold text-white"
                        style={{ backgroundColor: exp.accentColor }}
                      >
                        {idx + 1}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-foreground shadow-xs">
                          <Check
                            className="h-3 w-3 text-[#2E9B63] stroke-[3]"
                            aria-hidden="true"
                          />
                          Explored
                        </span>
                      )}
                    </div>
                    <div className="overflow-hidden rounded-2xl">
                      <ExperimentIllustration
                        slug={exp.slug}
                        className="w-full h-40 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                    <div className="space-y-1">
                      <h3 className="font-display text-2xl font-extrabold text-foreground leading-tight">
                        {exp.title}
                      </h3>
                      <p className="text-sm font-medium text-muted">
                        {exp.question}
                      </p>
                    </div>

                    <div
                      className="inline-flex items-center gap-1.5 text-sm font-bold pt-1"
                      style={{ color: exp.accentColor }}
                    >
                      <span>Play</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
