"use client";

import dynamic from "next/dynamic";
import React from "react";

function LabSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10"
      aria-busy="true"
      aria-label="Loading interactive laboratory"
    >
      <div className="h-[620px] w-full rounded-lg border border-border bg-surface animate-pulse flex items-center justify-center">
        <span className="font-mono text-xs text-muted">
          Initializing scientific simulation…
        </span>
      </div>
    </div>
  );
}

const EarthScaleLab = dynamic(
  () => import("@/features/earth-scale/earth-scale-lab").then((m) => m.EarthScaleLab),
  { loading: () => <LabSkeleton /> }
);
const HorizonLab = dynamic(
  () => import("@/features/horizon/horizon-lab").then((m) => m.HorizonLab),
  { loading: () => <LabSkeleton /> }
);
const EratosthenesLab = dynamic(
  () => import("@/features/eratosthenes/eratosthenes-lab").then((m) => m.EratosthenesLab),
  { loading: () => <LabSkeleton /> }
);
const LunarEclipseLab = dynamic(
  () => import("@/features/lunar-eclipse/lunar-eclipse-lab").then((m) => m.LunarEclipseLab),
  { loading: () => <LabSkeleton /> }
);
const DayAndNightLab = dynamic(
  () => import("@/features/day-and-night/day-and-night-lab").then((m) => m.DayAndNightLab),
  { loading: () => <LabSkeleton /> }
);
const StarsAndLatitudeLab = dynamic(
  () => import("@/features/stars-and-latitude/stars-and-latitude-lab").then((m) => m.StarsAndLatitudeLab),
  { loading: () => <LabSkeleton /> }
);
const FlightRoutesLab = dynamic(
  () => import("@/features/flight-routes/flight-routes-lab").then((m) => m.FlightRoutesLab),
  { loading: () => <LabSkeleton /> }
);
const GravityLab = dynamic(
  () => import("@/features/gravity/gravity-lab").then((m) => m.GravityLab),
  { loading: () => <LabSkeleton /> }
);

export function ExperimentLoader({ slug }: { slug: string }) {
  switch (slug) {
    case "earth-scale":
      return <EarthScaleLab />;
    case "horizon":
      return <HorizonLab />;
    case "eratosthenes":
      return <EratosthenesLab />;
    case "lunar-eclipse":
      return <LunarEclipseLab />;
    case "day-and-night":
      return <DayAndNightLab />;
    case "stars-and-latitude":
      return <StarsAndLatitudeLab />;
    case "flight-routes":
      return <FlightRoutesLab />;
    case "gravity":
      return <GravityLab />;
    default:
      return null;
  }
}
