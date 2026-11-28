import type { MetadataRoute } from "next";
import { EXPERIMENTS } from "@/data/experiments";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://beyondthehorizon.science";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "monthly", priority: 1.0 },
    { url: `${baseUrl}/experiments`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/sources`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const experimentRoutes: MetadataRoute.Sitemap = EXPERIMENTS.map((exp) => ({
    url: `${baseUrl}/experiments/${exp.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...experimentRoutes];
}
