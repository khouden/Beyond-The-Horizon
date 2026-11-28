import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { EXPERIMENTS } from "@/data/experiments";
import { SCIENTIFIC_SOURCES, type EvidenceKind } from "@/data/sources";

export const metadata: Metadata = {
  title: "Scientific Sources & References",
  description:
    "Primary NASA, NOAA, USGS, CERN, and academic references behind Beyond the Horizon.",
};

const KIND_LABELS: Record<EvidenceKind, { label: string; bg: string; text: string }> = {
  observation: { label: "Observation", bg: "#EAF6FD", text: "#1C6EA4" },
  geodetic: { label: "Earth Data", bg: "#ECF9F2", text: "#2A7B52" },
  historical: { label: "History", bg: "#FFF8E6", text: "#9A6700" },
  reference: { label: "Physics & Math", bg: "#EEF5FF", text: "#2F58C6" },
};

export default function SourcesPage() {
  const topics = Array.from(new Set(SCIENTIFIC_SOURCES.map((s) => s.topic)));

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16 space-y-12">
      <header className="space-y-3 max-w-2xl">
        <span className="inline-block rounded-full bg-secondary-bg px-4 py-1 text-xs font-bold text-primary">
          Evidence &amp; Credits
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          Scientific sources &amp; references
        </h1>
        <p className="text-base sm:text-lg text-muted">
          Every simulation here is grounded in published resources from NASA,
          NOAA, USGS, CERN Science in School, and university optics guides.
        </p>
      </header>

      <div className="space-y-10">
        {topics.map((topic) => {
          const items = SCIENTIFIC_SOURCES.filter((s) => s.topic === topic);
          return (
            <section key={topic} className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-foreground">
                {topic}
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {items.map((src) => {
                  const badge = KIND_LABELS[src.kind];
                  return (
                    <div
                      key={src.id}
                      className="rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-muted">
                            {src.publisher}
                          </span>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            style={{ backgroundColor: badge.bg, color: badge.text }}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-1.5 text-base font-bold text-foreground hover:text-primary"
                        >
                          <span>{src.title}</span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0 mt-1 text-muted group-hover:text-primary"
                            aria-hidden="true"
                          />
                        </a>
                        <p className="text-xs sm:text-sm text-muted">
                          {src.supports}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
                        {src.experiments.map((slug) => {
                          const exp = EXPERIMENTS.find((e) => e.slug === slug);
                          if (!exp) return null;
                          return (
                            <Link
                              key={slug}
                              href={`/experiments/${slug}`}
                              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-foreground hover:opacity-80"
                              style={{ backgroundColor: exp.pastelBg }}
                            >
                              {exp.title}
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
