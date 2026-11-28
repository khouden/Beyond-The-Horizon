import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About & How It Works",
  description:
    "How Beyond the Horizon turns real planetary science into hands-on mini-games for curious minds of all ages.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16 space-y-12">
      <header className="space-y-4">
        <span className="inline-block rounded-full bg-secondary-bg px-4 py-1 text-xs font-bold text-primary">
          About Beyond the Horizon
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          Curiosity first. Real science underneath.
        </h1>
        <p className="text-lg text-muted max-w-2xl">
          Instead of asking you to memorize facts, each playground lets you
          zoom, sail, cast shadows, spin the globe, and drop apples to see how
          observations match a round planet.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-surface p-6 space-y-2.5">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Almost a sphere (an oblate spheroid)
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Our simulations often use a mean radius of 6,371 km for clarity.
            Because Earth spins every day, it bulges slightly at the equator
            (6,378 km radius vs. 6,357 km at the poles—about 0.33% flatter).
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6 space-y-2.5">
          <h2 className="font-display text-2xl font-bold text-foreground">
            100% browser-based &amp; private
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Every calculation runs right inside your device using SI units—no
            accounts, no ads, no tracking, and no API keys. Map data comes from
            public-domain Natural Earth vector boundaries.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/experiments/earth-scale"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white shadow-[0_4px_0_0_#2c56c8] hover:bg-[#3666e8]"
        >
          <span>Play Experiment 01</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/sources"
          className="inline-flex h-12 items-center rounded-full border-2 border-border bg-surface px-6 text-sm font-bold text-foreground hover:border-primary"
        >
          View scientific sources
        </Link>
      </div>
    </div>
  );
}
