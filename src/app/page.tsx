import type { Metadata } from "next";
import { HomeHero } from "@/components/home/hero";
import { FeaturedExperiment } from "@/components/home/featured-experiment";
import { ExperimentCollection } from "@/components/home/experiment-collection";

export const metadata: Metadata = {
  title: "Beyond the Horizon — Is Earth Really Round?",
  description:
    "Play with eight interactive scientific experiments to discover why Earth looks flat, where ships go at the horizon, how shadows measure a planet, and which way is down.",
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeaturedExperiment />
      <ExperimentCollection />
    </>
  );
}
