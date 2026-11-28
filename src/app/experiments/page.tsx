import type { Metadata } from "next";
import { ExperimentCollection } from "@/components/home/experiment-collection";

export const metadata: Metadata = {
  title: "All 8 Interactive Experiments",
  description:
    "Pick any of the eight hands-on science playgrounds exploring Earth's shape, horizon, shadows, eclipses, daylight, stars, flights, and gravity.",
};

export default function ExperimentsIndexPage() {
  return (
    <div className="bg-background">
      <div className="mx-auto max-w-[1320px] px-4 pt-10 sm:px-6 lg:px-10">
        <p className="text-base sm:text-lg font-semibold text-muted max-w-2xl">
          Pick any playground below and drag, spin, or drop things to see how
          our planet works.
        </p>
      </div>
      <ExperimentCollection />
    </div>
  );
}
