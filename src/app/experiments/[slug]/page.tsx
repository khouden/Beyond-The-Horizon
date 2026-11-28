import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EXPERIMENT_BY_SLUG, EXPERIMENTS } from "@/data/experiments";
import { ExperimentLoader } from "@/components/experiments/experiment-loader";

export function generateStaticParams() {
  return EXPERIMENTS.map((exp) => ({ slug: exp.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const experiment = EXPERIMENT_BY_SLUG[slug];
  if (!experiment) {
    return { title: "Experiment Not Found" };
  }

  return {
    title: `Experiment ${experiment.number}: ${experiment.title}`,
    description: `${experiment.question} ${experiment.shortDescription}`,
    openGraph: {
      title: `${experiment.title} — Beyond the Horizon`,
      description: experiment.shortDescription,
    },
  };
}

export default async function ExperimentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const experiment = EXPERIMENT_BY_SLUG[slug];
  if (!experiment) {
    notFound();
  }

  return <ExperimentLoader slug={experiment.slug} />;
}
