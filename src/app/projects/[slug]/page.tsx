import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AlbumCover } from "@/components/ui/album-cover";
import { ButtonLink } from "@/components/ui/button-link";
import { ContentSection } from "@/components/ui/content-section";
import { FadeIn } from "@/components/ui/fade-in";
import { Paragraphs } from "@/components/ui/paragraphs";
import { StatusLabel } from "@/components/ui/status-label";
import { getPublishedProjectBySlug, getPublishedProjects } from "@/db/queries/public";
import { hasText } from "@/lib/format";
import { routes } from "@/lib/routes";
import { launchLabelFor, projectStatusLabels } from "@/lib/site";

/**
 * Cache Components requires at least one value here. When no projects are
 * published, a placeholder slug is returned; it renders the 404 page.
 */
const NO_PROJECTS_SLUG = "no-published-projects";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  if (projects.length === 0) return [{ slug: NO_PROJECTS_SLUG }];
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.description ?? undefined,
    alternates: { canonical: routes.project(project.slug) },
    openGraph: { type: "article", title: project.title, description: project.description ?? undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const visuals = project.assets.filter((asset) => asset.kind !== "file");
  const files = project.assets.filter((asset) => asset.kind === "file");

  return (
    <article className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Link href={routes.projects} className="link-underline text-sm text-muted">
        ← All projects
      </Link>

      <FadeIn className="mt-8 grid gap-8 border-b border-rule pb-12 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-12">
        <AlbumCover
          src={project.coverImageUrl}
          alt={project.coverImageAlt}
          title={project.title}
          sizes="(min-width: 640px) 320px, 100vw"
          priority
        />
        <div className="flex flex-col justify-end">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {project.category ? <p className="eyebrow">{project.category}</p> : null}
            {project.status === "in_progress" ? (
              <StatusLabel status={project.status} />
            ) : (
              <p className="eyebrow">{projectStatusLabels.completed}</p>
            )}
          </div>
          <h1 className="mt-2 text-5xl leading-[1.02] sm:text-6xl">{project.title}</h1>
          {project.description ? (
            <p className="mt-5 max-w-[56ch] text-lg text-muted">{project.description}</p>
          ) : null}
          {project.launchUrl ? (
            <div className="mt-8">
              <ButtonLink href={project.launchUrl} external>
                {launchLabelFor(project)}
              </ButtonLink>
            </div>
          ) : null}
        </div>
      </FadeIn>

      <div>
        {hasText(project.problem) ? (
          <ContentSection title="Problem" id="problem">
            <Paragraphs text={project.problem} />
          </ContentSection>
        ) : null}
        {hasText(project.role) ? (
          <ContentSection title="My role" id="role">
            <Paragraphs text={project.role} />
          </ContentSection>
        ) : null}
        {hasText(project.result) ? (
          <ContentSection title="Result" id="result">
            <Paragraphs text={project.result} />
          </ContentSection>
        ) : null}
        {project.skills.length > 0 || project.technologies.length > 0 ? (
          <ContentSection title="Skills & technologies" id="skills">
            <TagList items={[...project.skills, ...project.technologies]} />
          </ContentSection>
        ) : null}
        {visuals.length > 0 ? (
          <ContentSection title="Gallery" id="gallery">
            <ul className="grid gap-6 sm:grid-cols-2">
              {visuals.map((asset) => (
                <li key={asset.url}>
                  <figure>
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                      <Image
                        src={asset.url}
                        alt={asset.alt ?? `${project.title} ${asset.kind}`}
                        fill
                        sizes="(min-width: 640px) 50vw, 100vw"
                        className="object-contain"
                      />
                    </div>
                    {asset.caption ? (
                      <figcaption className="mt-2 text-sm text-muted">{asset.caption}</figcaption>
                    ) : null}
                  </figure>
                </li>
              ))}
            </ul>
          </ContentSection>
        ) : null}
        {files.length > 0 ? (
          <ContentSection title="Files" id="files">
            <ul className="space-y-2">
              {files.map((file) => (
                <li key={file.url}>
                  <a href={file.url} className="link-underline" target="_blank" rel="noopener noreferrer">
                    {file.caption ?? file.alt ?? "Download file"}
                  </a>
                </li>
              ))}
            </ul>
          </ContentSection>
        ) : null}
      </div>
    </article>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="border border-rule px-3 py-1 text-sm">
          {item}
        </li>
      ))}
    </ul>
  );
}
