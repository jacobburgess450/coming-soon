import type { Metadata } from "next";
import Link from "next/link";

import { AlbumCover } from "@/components/ui/album-cover";
import { FadeIn } from "@/components/ui/fade-in";
import { PageHeader } from "@/components/ui/page-header";
import { StatusLabel } from "@/components/ui/status-label";
import { getPublishedProjects } from "@/db/queries/public";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects, each with a short case study.",
  alternates: { canonical: "/projects" },
};

/**
 * Conventional project list (Phase 1). Phase 3 adds the vinyl carousel on top
 * of the same data; this page stays as the accessible, linkable fallback.
 */
export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <PageHeader eyebrow="Projects" title="The collection" />

      {projects.length === 0 ? (
        <p className="mt-12 text-muted">No projects are published yet.</p>
      ) : (
        <FadeIn delay={0.08}>
          <ol className="mt-4">
            {projects.map((project, index) => (
              <li key={project.id} className="border-b border-rule last:border-none">
                <Link
                  href={routes.project(project.slug)}
                  className="group grid grid-cols-[6rem_1fr] items-start gap-5 py-8 sm:grid-cols-[3rem_10rem_1fr] sm:gap-8 sm:py-10"
                >
                  <span className="hidden pt-1 text-sm tabular-nums text-muted sm:block">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="transition-transform duration-300 group-hover:-translate-y-0.5">
                    <AlbumCover
                      src={project.coverImageUrl}
                      alt={project.coverImageAlt}
                      title={project.title}
                      sizes="(min-width: 640px) 160px, 96px"
                      priority={index < 2}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {project.category ? <p className="eyebrow">{project.category}</p> : null}
                      <StatusLabel status={project.status} />
                    </div>
                    <h2 className="mt-1 text-3xl transition-colors duration-200 group-hover:text-timber sm:text-4xl">
                      {project.title}
                    </h2>
                    {project.description ? (
                      <p className="mt-3 max-w-[60ch] text-muted">{project.description}</p>
                    ) : null}
                    <p className="mt-4 text-sm font-medium">
                      <span className="link-underline">Read the case study</span>
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </FadeIn>
      )}
    </div>
  );
}
