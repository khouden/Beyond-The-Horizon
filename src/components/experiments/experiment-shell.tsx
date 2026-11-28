"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ExternalLink,
  Eye,
  Lightbulb,
} from "lucide-react";
import { EXPERIMENTS, type ExperimentMeta } from "@/data/experiments";
import { getSourcesForExperiment } from "@/data/sources";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { KatexFormula } from "@/components/ui/katex-formula";
import { useExplorationStore } from "@/stores/exploration-store";
import { cn } from "@/lib/utils";

export interface MathFormulaSpec {
  label: string;
  latex: string;
  description: string;
}

export interface ExperimentMathSection {
  summary: string;
  formulas: MathFormulaSpec[];
  variables: { symbol: string; meaning: string; unit: string }[];
  assumptions: string[];
  workedExample: string;
}

interface ExperimentShellProps {
  experiment: ExperimentMeta;
  math: ExperimentMathSection;
  liveMathResult?: React.ReactNode;
  children: React.ReactNode;
}

const emptySub = () => () => {};

export function ExperimentShell({
  experiment,
  math,
  liveMathResult,
  children,
}: ExperimentShellProps) {
  const index = EXPERIMENTS.findIndex((e) => e.slug === experiment.slug);
  const prev = index > 0 ? EXPERIMENTS[index - 1] : null;
  const next = index < EXPERIMENTS.length - 1 ? EXPERIMENTS[index + 1] : null;
  const sources = getSourcesForExperiment(experiment.slug);
  const exploredSlugs = useExplorationStore((s) => s.exploredSlugs);
  const mounted = useSyncExternalStore(
    emptySub,
    () => true,
    () => false
  );
  const explored = mounted ? exploredSlugs : [];

  return (
    <article className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10 space-y-10">
      {/* Progress Dots + Big Playful Question */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="rounded-full px-3.5 py-1 text-xs font-bold text-foreground"
              style={{ backgroundColor: experiment.pastelBg }}
            >
              {index + 1} of {EXPERIMENTS.length}
            </span>

            {/* Eight Interactive Experiment Dots */}
            <nav
              aria-label="Jump to experiment"
              className="flex items-center gap-1.5"
            >
              {EXPERIMENTS.map((item) => {
                const isCurrent = item.slug === experiment.slug;
                const isDone = explored.includes(item.slug);
                return (
                  <Link
                    key={item.slug}
                    href={`/experiments/${item.slug}`}
                    aria-label={`Experiment ${item.number}: ${item.title}`}
                    title={`${item.number} · ${item.title}`}
                    className={cn(
                      "inline-flex h-3.5 items-center justify-center rounded-full transition-all",
                      isCurrent
                        ? "w-8"
                        : "w-3.5 opacity-60 hover:opacity-100 hover:scale-110"
                    )}
                    style={{
                      backgroundColor:
                        isCurrent || isDone ? item.accentColor : "#CBD5E1",
                    }}
                  >
                    {isDone && !isCurrent && (
                      <Check
                        className="h-2.5 w-2.5 text-white stroke-[3]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <Link
            href="/experiments"
            className="text-xs font-bold text-muted hover:text-foreground transition-colors"
          >
            All experiments
          </Link>
        </div>

        <div className="space-y-2 max-w-3xl">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-foreground leading-[1.08]">
            {experiment.question}
          </h1>
          <p className="text-base sm:text-lg font-medium text-muted">
            {experiment.instruction}
          </p>
        </div>
      </header>

      {/* The Interactive Playground */}
      {children}

      {/* Progressive Disclosure — Collapsed by Default */}
      <section aria-label="Show me the science" className="space-y-3 pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-muted px-1">
          Curious to know more?
        </p>

        <Accordion type="multiple" className="space-y-3">
          {/* 1. Why does this happen? + Try it yourself */}
          <AccordionItem
            value="why"
            className="rounded-2xl border border-border bg-surface overflow-hidden"
          >
            <AccordionTrigger className="px-5 py-4 hover:bg-background/50">
              <span className="flex items-center gap-3 font-display text-lg font-bold text-foreground">
                <Lightbulb
                  className="h-5 w-5 shrink-0"
                  style={{ color: experiment.accentColor }}
                  aria-hidden="true"
                />
                Why does this happen?
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-6 pt-3 space-y-5 text-sm sm:text-base text-foreground/85">
              <div className="space-y-2">
                <p className="font-bold text-foreground">
                  {experiment.discoveryTitle} {experiment.discoverySummary}
                </p>
                <p className="text-muted">
                  {experiment.conclusion.demonstrates}{" "}
                  {experiment.conclusion.consistentWithSphere}
                </p>
                <p className="text-xs text-muted">
                  <strong>Scope note:</strong>{" "}
                  {experiment.conclusion.cannotEstablishAlone}
                </p>
              </div>

              <div className="rounded-2xl bg-background p-4 sm:p-5 space-y-2.5">
                <p className="font-display text-base font-bold text-foreground">
                  Try it yourself: {experiment.tryItYourself.title}
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-foreground/85">
                  {experiment.tryItYourself.instructions.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                {experiment.tryItYourself.safetyNote && (
                  <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#FFF8E6] px-3.5 py-2.5 text-xs font-semibold text-[#8E6100]">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{experiment.tryItYourself.safetyNote}</span>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 2. What can we observe? */}
          <AccordionItem
            value="observations"
            className="rounded-2xl border border-border bg-surface overflow-hidden"
          >
            <AccordionTrigger className="px-5 py-4 hover:bg-background/50">
              <span className="flex items-center gap-3 font-display text-lg font-bold text-foreground">
                <Eye className="h-5 w-5 shrink-0 text-ocean" aria-hidden="true" />
                Real-world observations vs. simulation
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-6 pt-3 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl bg-[#EAF6FD]/60 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1C6EA4]">
                  What people observe outdoors
                </p>
                <ul className="space-y-2 text-sm text-foreground/85">
                  {experiment.observations.realObservations.map((o) => (
                    <li key={o}>• {o}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-[#FFF2EC]/70 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B84F20]">
                  What the model predicts
                </p>
                <ul className="space-y-2 text-sm text-foreground/85">
                  {experiment.observations.modelPredictions.map((p) => (
                    <li key={p}>• {p}</li>
                  ))}
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 3. Explore the math */}
          <AccordionItem
            value="math"
            className="rounded-2xl border border-border bg-surface overflow-hidden"
          >
            <AccordionTrigger className="px-5 py-4 hover:bg-background/50">
              <span className="flex items-center gap-3 font-display text-lg font-bold text-foreground">
                <Calculator className="h-5 w-5 shrink-0 text-purple" aria-hidden="true" />
                Explore the math
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-6 pt-3 space-y-5">
              <p className="text-sm text-muted">{math.summary}</p>
              {liveMathResult && (
                <div className="rounded-2xl bg-secondary-bg p-4 text-sm font-semibold text-foreground">
                  {liveMathResult}
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {math.formulas.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-2xl bg-background p-4 space-y-2"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">
                      {f.label}
                    </p>
                    <KatexFormula expression={f.latex} displayMode />
                    <p className="text-xs text-muted">{f.description}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs text-muted">
                <div className="space-y-1.5">
                  <p className="font-bold uppercase tracking-wider text-foreground">
                    Variables
                  </p>
                  {math.variables.map((v) => (
                    <p key={v.symbol}>
                      <strong className="text-foreground">{v.symbol}</strong> —{" "}
                      {v.meaning} ({v.unit})
                    </p>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="font-bold uppercase tracking-wider text-foreground">
                    Assumptions &amp; Example
                  </p>
                  {math.assumptions.map((a) => (
                    <p key={a}>• {a}</p>
                  ))}
                  <p className="rounded-xl bg-background p-3 text-foreground">
                    {math.workedExample}
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 4. Scientific sources */}
          <AccordionItem
            value="sources"
            className="rounded-2xl border border-border bg-surface overflow-hidden"
          >
            <AccordionTrigger className="px-5 py-4 hover:bg-background/50">
              <span className="flex items-center gap-3 font-display text-lg font-bold text-foreground">
                <BookOpen className="h-5 w-5 shrink-0 text-land" aria-hidden="true" />
                Scientific sources ({sources.length})
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-6 pt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {sources.map((src) => (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl border border-border bg-background p-4 hover:border-primary transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-muted mb-1">
                    <span>{src.publisher}</span>
                    <ExternalLink className="h-3.5 w-3.5 group-hover:text-primary" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-bold text-foreground group-hover:text-primary">
                    {src.title}
                  </p>
                  <p className="mt-1 text-xs text-muted">{src.supports}</p>
                </a>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Playful Next / Previous Footer */}
      <nav
        aria-label="Experiment sequence navigation"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8"
      >
        {prev ? (
          <Link
            href={`/experiments/${prev.slug}`}
            className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-border bg-surface px-5 text-sm font-bold text-foreground hover:border-foreground/35 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{prev.title}</span>
          </Link>
        ) : (
          <Link
            href="/experiments"
            className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-border bg-surface px-5 text-sm font-bold text-foreground hover:border-foreground/35 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All experiments</span>
          </Link>
        )}

        {next ? (
          <Link
            href={`/experiments/${next.slug}`}
            className="inline-flex h-13 items-center gap-2.5 rounded-full bg-primary px-7 text-base font-bold text-white shadow-[0_4px_0_0_#2c56c8] hover:bg-[#3666e8] active:translate-y-0.5 active:shadow-none transition-all"
          >
            <span>Next experiment: {next.title}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/experiments"
            className="inline-flex h-13 items-center gap-2.5 rounded-full bg-land px-7 text-base font-bold text-foreground shadow-[0_4px_0_0_#3e9b6b] hover:opacity-95 transition-all"
          >
            <span>Explore all experiments</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
