import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeHero } from "@/components/home/hero";
import { EarthStatistics } from "@/components/home/earth-statistics";
import { FeaturedExperiment } from "@/components/home/featured-experiment";
import { ExperimentCollection } from "@/components/home/experiment-collection";
import { ScientificMethodSection } from "@/components/home/scientific-method";

export const metadata: Metadata = {
  title: "Beyond the Horizon — Discover the Shape of Our World",
  description:
    "Explore eight interactive scientific experiments that reveal Earth's curvature, gravity, rotation, and shape through animations, observations, and mathematics.",
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <EarthStatistics />
      <FeaturedExperiment />
      <ExperimentCollection />
      <ScientificMethodSection />

      {/* 7.6 Closing Section */}
      <section
        aria-labelledby="closing-heading"
        className="bg-space py-24 lg:py-32 text-white"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-sunlight">
              A World of Evidence · One Extraordinary Planet
            </p>
            <h2
              id="closing-heading"
              className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.05]"
            >
              The evidence is all around us.
            </h2>
            <p className="prose-editorial text-base sm:text-lg text-white/75">
              You don&apos;t have to take any model on trust. Walk out to a clear
              shoreline, measure a noon shadow with a friend in another city,
              spot Polaris above the northern horizon, or examine our primary
              scientific references.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/experiments"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-white hover:bg-[#1d4bc0] transition-colors"
              >
                <span>Explore all 8 experiments</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sources"
                className="inline-flex h-11 items-center rounded-md border border-white/25 px-5 text-sm font-medium text-white hover:border-white/55 transition-colors"
              >
                Examine scientific sources
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
