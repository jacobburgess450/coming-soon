/**
 * Public content queries — the only way public pages read the database.
 *
 * Rules enforced here, so no page can get them wrong:
 * - Only published projects and published experience entries are returned.
 * - Only visible contact links are returned.
 * - The featured project is returned only if it is published.
 *
 * Results are cached with the "content" cache profile (next.config.ts) and
 * tagged so the Phase 4 dashboard can refresh them instantly with updateTag().
 */
import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { getDb } from "../client";
import {
  aboutPhotos,
  achievements,
  certifications,
  contactLinks,
  education,
  experienceEntries,
  profile,
  projectAssets,
  projects,
  skills,
} from "../schema";

export const contentTags = {
  profile: "profile",
  projects: "projects",
  experience: "experience",
  contact: "contact",
} as const;

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export type PublicProfile = {
  name: string;
  tagline: string | null;
  biography: string | null;
  careerInterests: string | null;
  personalInterests: string | null;
  musicalBackground: string | null;
  creativePursuits: string | null;
  performancePhotoUrl: string | null;
  performancePhotoAlt: string | null;
  resumeUrl: string | null;
};

export async function getProfile(): Promise<PublicProfile | null> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.profile);

  const [row] = await getDb()
    .select({
      name: profile.name,
      tagline: profile.tagline,
      biography: profile.biography,
      careerInterests: profile.careerInterests,
      personalInterests: profile.personalInterests,
      musicalBackground: profile.musicalBackground,
      creativePursuits: profile.creativePursuits,
      performancePhotoUrl: profile.performancePhotoUrl,
      performancePhotoAlt: profile.performancePhotoAlt,
      resumeUrl: profile.resumeUrl,
    })
    .from(profile)
    .where(eq(profile.id, 1))
    .limit(1);

  return row ?? null;
}

export type PublicAboutPhoto = { url: string; alt: string; caption: string | null };

export async function getAboutPhotos(): Promise<PublicAboutPhoto[]> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.profile);

  return getDb()
    .select({ url: aboutPhotos.url, alt: aboutPhotos.alt, caption: aboutPhotos.caption })
    .from(aboutPhotos)
    .orderBy(asc(aboutPhotos.sortOrder), asc(aboutPhotos.createdAt));
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

const projectSummaryColumns = {
  id: projects.id,
  slug: projects.slug,
  title: projects.title,
  category: projects.category,
  status: projects.status,
  description: projects.description,
  coverImageUrl: projects.coverImageUrl,
  coverImageAlt: projects.coverImageAlt,
};

export type PublicProjectSummary = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  status: "completed" | "in_progress";
  description: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
};

export type PublicProjectAsset = {
  kind: "artwork" | "screenshot" | "file";
  url: string;
  alt: string | null;
  caption: string | null;
};

export type PublicProject = PublicProjectSummary & {
  problem: string | null;
  role: string | null;
  result: string | null;
  skills: string[];
  technologies: string[];
  launchUrl: string | null;
  launchType: "app" | "website" | "demo" | "file" | "repository" | null;
  launchLabel: string | null;
  assets: PublicProjectAsset[];
};

export async function getPublishedProjects(): Promise<PublicProjectSummary[]> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.projects);

  return getDb()
    .select(projectSummaryColumns)
    .from(projects)
    .where(eq(projects.isPublished, true))
    .orderBy(asc(projects.sortOrder), asc(projects.createdAt));
}

export async function getPublishedProjectBySlug(slug: string): Promise<PublicProject | null> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.projects);

  const db = getDb();
  const [project] = await db
    .select({
      ...projectSummaryColumns,
      problem: projects.problem,
      role: projects.role,
      result: projects.result,
      skills: projects.skills,
      technologies: projects.technologies,
      launchUrl: projects.launchUrl,
      launchType: projects.launchType,
      launchLabel: projects.launchLabel,
    })
    .from(projects)
    .where(and(eq(projects.slug, slug), eq(projects.isPublished, true)))
    .limit(1);

  if (!project) return null;

  const assets = await db
    .select({
      kind: projectAssets.kind,
      url: projectAssets.url,
      alt: projectAssets.alt,
      caption: projectAssets.caption,
    })
    .from(projectAssets)
    .where(eq(projectAssets.projectId, project.id))
    .orderBy(asc(projectAssets.sortOrder), asc(projectAssets.createdAt));

  return { ...project, assets };
}

/** The project the record player opens, or null if none is set or it is a draft. */
export async function getFeaturedProject(): Promise<PublicProjectSummary | null> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.projects, contentTags.profile);

  const [row] = await getDb()
    .select(projectSummaryColumns)
    .from(profile)
    .innerJoin(projects, eq(profile.featuredProjectId, projects.id))
    .where(and(eq(profile.id, 1), eq(projects.isPublished, true)))
    .limit(1);

  return row ?? null;
}

// ---------------------------------------------------------------------------
// Experience and résumé
// ---------------------------------------------------------------------------

export type ExperienceType = "professional" | "internship" | "entrepreneurial" | "leadership";

export type PublicExperience = {
  entries: {
    id: string;
    type: ExperienceType;
    organization: string;
    role: string;
    location: string | null;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    description: string | null;
    accomplishments: string[];
  }[];
  education: {
    id: string;
    institution: string;
    degree: string | null;
    majors: string[];
    minors: string[];
    graduationYear: number | null;
    isExpectedGraduation: boolean;
    coursework: string[];
    honors: string | null;
    description: string | null;
  }[];
  certifications: {
    id: string;
    name: string;
    issuer: string | null;
    issuedOn: string | null;
    credentialUrl: string | null;
  }[];
  skills: { id: string; name: string; category: string | null }[];
  achievements: {
    id: string;
    title: string;
    description: string | null;
    achievedOn: string | null;
  }[];
};

export async function getExperience(): Promise<PublicExperience> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.experience);

  const db = getDb();
  const [entryRows, educationRows, certificationRows, skillRows, achievementRows] =
    await Promise.all([
      db
        .select({
          id: experienceEntries.id,
          type: experienceEntries.type,
          organization: experienceEntries.organization,
          role: experienceEntries.role,
          location: experienceEntries.location,
          startDate: experienceEntries.startDate,
          endDate: experienceEntries.endDate,
          isCurrent: experienceEntries.isCurrent,
          description: experienceEntries.description,
          accomplishments: experienceEntries.accomplishments,
        })
        .from(experienceEntries)
        .where(eq(experienceEntries.isPublished, true))
        .orderBy(asc(experienceEntries.sortOrder), asc(experienceEntries.createdAt)),
      db
        .select({
          id: education.id,
          institution: education.institution,
          degree: education.degree,
          majors: education.majors,
          minors: education.minors,
          graduationYear: education.graduationYear,
          isExpectedGraduation: education.isExpectedGraduation,
          coursework: education.coursework,
          honors: education.honors,
          description: education.description,
        })
        .from(education)
        .orderBy(asc(education.sortOrder), asc(education.createdAt)),
      db
        .select({
          id: certifications.id,
          name: certifications.name,
          issuer: certifications.issuer,
          issuedOn: certifications.issuedOn,
          credentialUrl: certifications.credentialUrl,
        })
        .from(certifications)
        .orderBy(asc(certifications.sortOrder), asc(certifications.createdAt)),
      db
        .select({ id: skills.id, name: skills.name, category: skills.category })
        .from(skills)
        .orderBy(asc(skills.sortOrder), asc(skills.createdAt)),
      db
        .select({
          id: achievements.id,
          title: achievements.title,
          description: achievements.description,
          achievedOn: achievements.achievedOn,
        })
        .from(achievements)
        .orderBy(asc(achievements.sortOrder), asc(achievements.createdAt)),
    ]);

  return {
    entries: entryRows,
    education: educationRows,
    certifications: certificationRows,
    skills: skillRows,
    achievements: achievementRows,
  };
}

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

export type PublicContact = {
  email: string | null;
  links: { id: string; kind: "linkedin" | "github" | "website" | "other"; label: string; url: string }[];
};

export async function getContact(): Promise<PublicContact> {
  "use cache";
  cacheLife("content");
  cacheTag(contentTags.contact, contentTags.profile);

  const db = getDb();
  const [[profileRow], links] = await Promise.all([
    db.select({ email: profile.email }).from(profile).where(eq(profile.id, 1)).limit(1),
    db
      .select({
        id: contactLinks.id,
        kind: contactLinks.kind,
        label: contactLinks.label,
        url: contactLinks.url,
      })
      .from(contactLinks)
      .where(eq(contactLinks.isVisible, true))
      .orderBy(asc(contactLinks.sortOrder), asc(contactLinks.createdAt)),
  ]);

  return { email: profileRow?.email ?? null, links };
}
