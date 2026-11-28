import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { EXPERIMENTS } from "@/data/experiments";
import { ExperimentIllustration } from "@/components/experiments/experiment-illustration";

export const metadata: Metadata = {
  title: "All Eight Interactive Experiments",
  description:
    "Explore all eight interactive scientific exhibits demonstrating Earth's scale, horizon geometry, Eratosthenes' shadow measurement, lunar eclipses, day and night, star altitudes, flight routes, and gravity.",
};

export default function ExperimentsIndexPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20 space-y-12">
      <header className="max-w-3xl space-y-4 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Exhibition Gallery
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-foreground">
          Eight independent lines of evidence.
        </h1>
        <p className="prose-editorial text-base sm:text-lg text-muted">
          Each exhibit pairs an interactive simulation with real-world
          observations, optional mathematics, and an activity you can test
          yourself. Start anywhere, or follow the exhibition in sequence.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {EXPERIMENTS.map((exp) => (
          <Link
            key={exp.slug}
            href={`/experiments/${exp.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-primary"
          >
            <div className="border-b border-border overflow-hidden">
              <ExperimentIllustration
                slug={exp.slug}
                className="w-full h-52 transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-muted">
                  <span>
                    Experiment {exp.number} · {exp.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Est. {exp.estimatedMinutes} min
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-foreground group-hover:text-primary transition-colors">
                  {exp.title}
                </h2>
                <p className="text-sm font-medium text-foreground/85">
                  {exp.question}
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  {exp.shortDescription}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-medium text-primary pt-2">
                <span>Launch experiment</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
