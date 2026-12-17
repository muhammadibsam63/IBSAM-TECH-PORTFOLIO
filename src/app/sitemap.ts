import type { MetadataRoute } from "next";
import { projectSeeds } from "@/lib/projects";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://md-ibsam-tech.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    { url: `${base}/projects`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/skills`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/experience`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/services`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/lab`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.8 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projectSeeds.map((project) => ({
    url: `${base}/projects/${project.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
