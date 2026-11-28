import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, AlertTriangle } from "lucide-react";
import { EXPERIMENTS, type ExperimentMeta } from "@/data/experiments";
import { getSourcesForExperiment } from "@/data/sources";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { KatexFormula } from "@/components/ui/katex-formula";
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
  activeStepIndex?: number;
  onSelectGuidedStep?: (index: number) => void;
  math: ExperimentMathSection;
  liveMathResult?: React.ReactNode;
  children: React.ReactNode;
}

export function ExperimentShell({
  experiment,
  activeStepIndex,
  onSelectGuidedStep,
  math,
  liveMathResult,
  children,
}: ExperimentShellProps) {
  const index = EXPERIMENTS.findIndex((e) => e.slug === experiment.slug);
  const prev = index > 0 ? EXPERIMENTS[index - 1] : null;
  const next = index < EXPERIMENTS.length - 1 ? EXPERIMENTS[index + 1] : null;
  const sources = getSourcesForExperiment(experiment.slug);

  return (
    <article className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14 space-y-16 lg:space-y-24">
      {/* Section A — Experiment Introduction */}
      <header className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4 text-xs font-mono text-muted">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/experiments"
              className="hover:text-foreground transition-colors"
            >
              Experiments
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground font-medium">
              Experiment {experiment.number} of 08
            </span>
            <span aria-hidden="true">·</span>
            <span>{experiment.category}</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Est. {experiment.estimatedMinutes} min exploration
            </span>
            <div className="hidden sm:flex items-center gap-2">
              {prev && (
                <Link
                  href={`/experiments/${prev.slug}`}
                  className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2.5 py-1 text-foreground hover:border-primary transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  <span>{prev.number}</span>
                </Link>
              )}
              {next && (
                <Link
                  href={`/experiments/${next.slug}`}
                  className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2.5 py-1 text-foreground hover:border-primary transition-colors"
                >
                  <span>{next.number}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Exhibit {experiment.number} · {experiment.title}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-foreground leading-[1.06]">
            {experiment.question}
          </h1>
          <p className="prose-editorial text-base sm:text-lg text-muted">
            {experiment.shortDescription}
          </p>
        </div>
      </header>

      {/* Section B — Interactive Laboratory */}
      {children}

      {/* Section C — Guided Explanation */}
      <section aria-labelledby="guided-explanation-heading" className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Step-by-step analysis
          </p>
          <h2
            id="guided-explanation-heading"
            className="font-serif text-3xl text-foreground"
          >
            How the phenomenon unfolds
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {experiment.guidedSteps.map((step, i) => {
            const isActive = activeStepIndex === i;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectGuidedStep?.(i)}
                className={cn(
                  "text-left rounded-md border p-5 transition-colors cursor-pointer",
                  isActive
                    ? "border-primary bg-surface shadow-xs"
                    : "border-border bg-surface/65 hover:border-foreground/30"
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-semibold text-primary">
                    0{i + 1}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    {step.highlightElement}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section D — What can we observe? */}
      <section
        aria-labelledby="observations-heading"
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 border-t border-border pt-12"
      >
        <div className="lg:col-span-4 space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Evidence & Predictions
          </p>
          <h2
            id="observations-heading"
            className="font-serif text-3xl text-foreground"
          >
            What can we observe?
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Distinguishing physical measurements in the real world from the
            mathematical predictions of our model.
          </p>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-md border border-border bg-surface p-6 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-ocean font-semibold">
              Real-World Observations
            </h3>
            <ul className="space-y-3 text-sm leading-relaxed text-foreground">
              {experiment.observations.realObservations.map((obs) => (
                <li key={obs} className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean" />
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-md border border-border bg-surface p-6 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-highlight font-semibold">
              Simulated Model Predictions
            </h3>
            <ul className="space-y-3 text-sm leading-relaxed text-foreground">
              {experiment.observations.modelPredictions.map((pred) => (
                <li key={pred} className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-highlight" />
                  <span>{pred}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section E — Explore the mathematics */}
      <section aria-labelledby="mathematics-heading">
        <Accordion type="single" collapsible>
          <AccordionItem value="math">
            <AccordionTrigger id="mathematics-heading">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-primary block mb-1">
                  Optional Mathematical Derivation
                </span>
                <span className="font-serif text-2xl text-foreground">
                  Explore the mathematics behind this experiment
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-6">
              <p className="prose-editorial text-sm sm:text-base text-muted">
                {math.summary}
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {math.formulas.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-md border border-border bg-background p-4 space-y-2"
                  >
                    <p className="font-mono text-xs uppercase tracking-wider text-muted">
                      {f.label}
                    </p>
                    <KatexFormula expression={f.latex} displayMode />
                    <p className="text-xs text-muted leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                ))}
              </div>

              {liveMathResult && (
                <div className="rounded-md border border-primary/25 bg-[#EFF4FD] p-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-primary mb-2">
                    Live Simulation Result
                  </p>
                  {liveMathResult}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-muted">
                    Variables & Units
                  </h4>
                  <dl className="divide-y divide-border border border-border rounded-md bg-background">
                    {math.variables.map((v) => (
                      <div
                        key={v.symbol}
                        className="flex items-baseline justify-between gap-4 px-3 py-2 text-xs"
                      >
                        <dt className="font-mono font-semibold text-foreground">
                          {v.symbol}
                        </dt>
                        <dd className="text-muted flex-1">{v.meaning}</dd>
                        <dd className="font-mono text-muted shrink-0">
                          {v.unit}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-wider text-muted mb-2">
                      Model Assumptions
                    </h4>
                    <ul className="space-y-1.5 text-xs text-muted">
                      {math.assumptions.map((a) => (
                        <li key={a}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-md border border-border bg-background p-3.5">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-muted mb-1">
                      Worked Example
                    </h4>
                    <p className="text-xs leading-relaxed text-foreground">
                      {math.workedExample}
                    </p>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Section F & G — Try it yourself + Scientific conclusion */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-md border border-border bg-surface p-6 sm:p-8 space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-land">
            Try It Yourself
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-foreground">
            {experiment.tryItYourself.title}
          </h2>
          <ol className="space-y-3 text-sm leading-relaxed text-foreground list-decimal pl-5">
            {experiment.tryItYourself.instructions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          {experiment.tryItYourself.safetyNote && (
            <div className="flex items-start gap-2.5 rounded-md border border-sunlight/50 bg-[#FDF8E8] p-3 text-xs text-foreground">
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-[#9f7613] mt-0.5"
                aria-hidden="true"
              />
              <span>{experiment.tryItYourself.safetyNote}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-md border border-border bg-surface p-6 sm:p-8 space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Scientific Conclusion
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-foreground">
            {experiment.keyDiscovery}
          </h2>
          <dl className="space-y-3 text-sm leading-relaxed">
            <div>
              <dt className="font-semibold text-foreground">
                What this experiment demonstrates
              </dt>
              <dd className="text-muted">
                {experiment.conclusion.demonstrates}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Consistency with a spherical Earth
              </dt>
              <dd className="text-muted">
                {experiment.conclusion.consistentWithSphere}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Scope & limitations
              </dt>
              <dd className="text-muted">
                {experiment.conclusion.cannotEstablishAlone}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                How it connects to independent lines of evidence
              </dt>
              <dd className="text-muted">
                {experiment.conclusion.connectionToOtherEvidence}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Section H — References */}
      <section aria-labelledby="references-heading" className="border-t border-border pt-10 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="references-heading"
            className="font-serif text-2xl text-foreground"
          >
            Scientific References
          </h2>
          <Link
            href="/sources"
            className="text-xs font-mono text-primary hover:underline"
          >
            View complete bibliography →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sources.map((src) => (
            <a
              key={src.id}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-md border border-border bg-surface p-4 hover:border-primary transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-muted mb-1">
                  <span>{src.publisher}</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {src.title}
                </p>
                <p className="mt-1 text-xs text-muted leading-relaxed">
                  {src.supports}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Section I — Continue Exploring */}
      <nav
        aria-label="Experiment sequence navigation"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-border pt-8"
      >
        <div className="flex-1">
          {prev ? (
            <Link
              href={`/experiments/${prev.slug}`}
              className="inline-flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3 hover:border-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-muted" aria-hidden="true" />
              <div>
                <span className="block font-mono text-[11px] text-muted">
                  Previous · {prev.number}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {prev.title}
                </span>
              </div>
            </Link>
          ) : (
            <Link
              href="/experiments"
              className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Experiments</span>
            </Link>
          )}
        </div>

        <div className="text-center font-mono text-xs text-muted">
          Experiment {experiment.number} / 08
        </div>

        <div className="flex-1 flex sm:justify-end">
          {next ? (
            <Link
              href={`/experiments/${next.slug}`}
              className="inline-flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3 hover:border-primary transition-colors text-right"
            >
              <div>
                <span className="block font-mono text-[11px] text-muted">
                  Next · {next.number}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {next.title}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href="/sources"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-[#1d4bc0]"
            >
              <span>Examine Scientific Sources</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
