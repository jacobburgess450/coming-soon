import type { MetadataRoute } from "next";

import { getPublishedProjects } from "@/db/queries/public";
import { routes } from "@/lib/routes";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const projects = await getPublishedProjects();
  const url = (path: string) => new URL(path, base).toString();

  return [
    { url: url(routes.home), priority: 1 },
    { url: url(routes.about), priority: 0.8 },
    { url: url(routes.projects), priority: 0.9 },
    { url: url(routes.experience), priority: 0.8 },
    { url: url(routes.contact), priority: 0.6 },
    ...projects.map((project) => ({ url: url(routes.project(project.slug)), priority: 0.7 })),
  ];
}
