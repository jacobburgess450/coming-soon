import { redirect } from "next/navigation";

import { getFeaturedProject } from "@/db/queries/public";
import { routes } from "@/lib/routes";

/**
 * /featured — where the record player leads. Opens the featured project chosen
 * in the database (profile.featured_project_id), or the project list if none
 * is set or it is unpublished.
 */
export default async function FeaturedProjectPage(): Promise<never> {
  const featured = await getFeaturedProject();
  redirect(featured ? routes.project(featured.slug) : routes.projects);
}
