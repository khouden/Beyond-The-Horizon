import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { EXPERIMENTS } from "@/data/experiments";
import {
  SCIENTIFIC_SOURCES,
  type EvidenceKind,
  type ScientificSource,
} from "@/data/sources";

export const metadata: Metadata = {
  title: "Scientific Sources & References",
  description:
    "Primary NASA, NOAA, USGS, CERN, and academic references supporting the measurements, geometry, and simulations in Beyond the Horizon.",
};

const KIND_LABELS: Record<EvidenceKind, { label: string; badgeClass: string }> = {
  observation: {
    label: "Scientific Observation",
    badgeClass: "border-ocean/35 bg-[#EEF4FA] text-ocean",
  },
  geodetic: {
    label: "Geodetic Data",
    badgeClass: "border-land/45 bg-[#EFF6F2] text-[#35634B]",
  },
  historical: {
    label: "Historical Measurement",
    badgeClass: "border-sunlight/50 bg-[#FDF8E8] text-[#8E680D]",
  },
  reference: {
    label: "Mathematical / Physical Reference",
    badgeClass: "border-border bg-background text-foreground",
  },
};

export default function SourcesPage() {
  const topics = Array.from(new Set(SCIENTIFIC_SOURCES.map((s) => s.topic)));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20 space-y-16">
      <header className="max-w-3xl space-y-4 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Evidence & Methodology
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-foreground">
          Scientific sources & references
        </h1>
        <p className="prose-editorial text-base sm:text-lg text-muted">
          Every number, formula, and geographical dataset in Beyond the Horizon
          is grounded in published geodetic, astronomical, and educational
          literature from NASA, NOAA, USGS, CERN Science in School, and
          university optics resources.
        </p>
      </header>

      {/* Epistemic Distinction Guide */}
      <section
        aria-labelledby="epistemic-guide"
        className="rounded-lg border border-border bg-surface p-6 sm:p-8 space-y-5"
      >
        <h2
          id="epistemic-guide"
          className="font-serif text-2xl text-foreground"
        >
          How we distinguish evidence from simulations
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 text-xs leading-relaxed">
          <div className="space-y-1.5">
            <p className="font-mono font-semibold text-ocean uppercase">
              1. Scientific Observations
            </p>
            <p className="text-muted">
              Repeatable physical measurements made outdoors—such as hull-down
              ships, solar noon shadow angles, lunar eclipse arcs, and star
              altitudes.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-mono font-semibold text-highlight uppercase">
              2. Mathematical Predictions
            </p>
            <p className="text-muted">
              Quantitative outputs computed from spherical geometry, Newtonian
              gravitation, or Haversine trigonometry inside our local browser
              engine.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-mono font-semibold text-[#8E680D] uppercase">
              3. Historical Measurements
            </p>
            <p className="text-muted">
              Classic determinations such as Eratosthenes&apos; Alexandria–Syene
              estimate, annotated with their historical assumptions.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-mono font-semibold text-foreground uppercase">
              4. Simulation Assumptions & Visuals
            </p>
            <p className="text-muted">
              Where scales or colors are exaggerated for clarity (e.g., 3D lunar
              eclipse distances or Earth&apos;s red umbra), the diagram labels
              them explicitly.
            </p>
          </div>
        </div>
      </section>

      {/* Sources Grouped by Topic */}
      <div className="space-y-14">
        {topics.map((topic) => {
          const items: ScientificSource[] = SCIENTIFIC_SOURCES.filter(
            (s) => s.topic === topic
          );
          return (
            <section key={topic} className="space-y-5">
              <h2 className="font-serif text-2xl sm:text-3xl text-foreground border-b border-border pb-3">
                {topic}
              </h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {items.map((src) => {
                  const badge = KIND_LABELS[src.kind];
                  return (
                    <div
                      key={src.id}
                      className="rounded-md border border-border bg-surface p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs text-muted">
                            {src.publisher}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-[10px] ${badge.badgeClass}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-1.5 text-base font-semibold text-foreground hover:text-primary transition-colors"
                        >
                          <span>{src.title}</span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0 mt-1 text-muted group-hover:text-primary"
                            aria-hidden="true"
                          />
                        </a>
                        <p className="text-xs sm:text-sm text-muted leading-relaxed">
                          {src.supports}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border text-[11px] font-mono">
                        <span className="text-muted">Supports:</span>
                        {src.experiments.map((slug) => {
                          const exp = EXPERIMENTS.find((e) => e.slug === slug);
                          if (!exp) return null;
                          return (
                            <Link
                              key={slug}
                              href={`/experiments/${slug}`}
                              className="rounded bg-background px-2 py-0.5 text-primary hover:underline border border-border"
                            >
                              {exp.number} · {exp.title}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
