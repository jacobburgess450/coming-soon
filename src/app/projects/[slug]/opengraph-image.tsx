import { ImageResponse } from "next/og";

import { ShareCard, shareImageSize } from "@/components/og/share-card";
import { getProfile, getPublishedProjectBySlug, getPublishedProjects } from "@/db/queries/public";

export const alt = "Project";
export const size = shareImageSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  if (projects.length === 0) return [{ slug: "no-published-projects" }];
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, profile] = await Promise.all([getPublishedProjectBySlug(slug), getProfile()]);
  return new ImageResponse(
    <ShareCard
      eyebrow={profile?.name ? `${profile.name} · Project` : "Project"}
      title={project?.title ?? "Project"}
      subtitle={project?.description}
    />,
    size,
  );
}
