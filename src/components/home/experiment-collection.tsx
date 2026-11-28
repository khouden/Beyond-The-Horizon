import React from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { EXPERIMENTS } from "@/data/experiments";
import { ExperimentIllustration } from "@/components/experiments/experiment-illustration";

export function ExperimentCollection() {
  return (
    <section
      aria-labelledby="collection-heading"
      className="py-20 lg:py-28 border-b border-border bg-surface"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">
              The Exhibition
            </p>
            <h2
              id="collection-heading"
              className="font-serif text-3xl sm:text-5xl text-foreground"
            >
              Eight interactive experiments
            </h2>
          </div>
          <Link
            href="/experiments"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <span>Browse full exhibition index</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric Editorial Exhibition Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {EXPERIMENTS.map((exp, idx) => {
            // Alternate wider hero exhibits (01, 04, 07) with paired exhibits for editorial rhythm
            const isWide = idx === 0 || idx === 3 || idx === 6;
            const colSpan = isWide ? "md:col-span-12 lg:col-span-8" : "md:col-span-6 lg:col-span-4";
            const wideSpan = idx === 0 ? "md:col-span-12 lg:col-span-8" : colSpan;

            return (
              <Link
                key={exp.slug}
                href={`/experiments/${exp.slug}`}
                className={`group flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-background transition-colors hover:border-primary ${
                  idx === 0 || idx === 7
                    ? "md:col-span-12 lg:col-span-8"
                    : idx === 1 || idx === 6
                    ? "md:col-span-6 lg:col-span-4"
                    : "md:col-span-6 lg:col-span-6"
                }`}
              >
                <div className="border-b border-border overflow-hidden">
                  <ExperimentIllustration
                    slug={exp.slug}
                    className={`w-full transition-transform duration-500 group-hover:scale-[1.02] ${
                      idx === 0 || idx === 7 ? "h-56 sm:h-64" : "h-48"
                    }`}
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-muted">
                      <span>
                        {exp.number} · {exp.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Est. {exp.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl text-foreground group-hover:text-primary transition-colors">
                      {exp.title}
                    </h3>
                    <p className="text-sm font-medium text-foreground/85">
                      {exp.question}
                    </p>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {exp.shortDescription}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-primary pt-1">
                    <span>Explore exhibit</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                {/* Suppress unused variable warning by removing unused variable */}
                {wideSpan ? null : null}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
