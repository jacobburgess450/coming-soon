/**
 * Content layer — the database schema.
 *
 * Every piece of personal content on the site lives in these tables.
 * The Phase 4 admin dashboard edits these same tables; it only adds the
 * Auth.js tables alongside them.
 *
 * Conventions:
 * - Long text fields are plain text. Separate paragraphs with a blank line.
 * - List fields (skills, accomplishments, coursework…) are Postgres text arrays.
 *   In the Neon console, write them as {"First item","Second item"}.
 * - Dates are stored as YYYY-MM-DD. Only the month and year are displayed,
 *   so use the 1st of the month (for example 2025-06-01).
 * - sort_order: lower numbers appear first.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

const sortOrder = integer("sort_order").notNull().default(0);

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const projectStatus = pgEnum("project_status", ["completed", "in_progress"]);

/** What the launch button opens. Used to pick a sensible default label. */
export const projectLaunchType = pgEnum("project_launch_type", [
  "app",
  "website",
  "demo",
  "file",
  "repository",
]);

export const projectAssetKind = pgEnum("project_asset_kind", ["artwork", "screenshot", "file"]);

export const experienceType = pgEnum("experience_type", [
  "professional",
  "internship",
  "entrepreneurial",
  "leadership",
]);

export const contactLinkKind = pgEnum("contact_link_kind", [
  "linkedin",
  "github",
  "website",
  "other",
]);

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Used in the URL: /projects/<slug>. Lowercase letters, numbers and hyphens. */
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category"),
  status: projectStatus("status").notNull().default("in_progress"),
  /** Drafts (false) are never shown on the public site. */
  isPublished: boolean("is_published").notNull().default(false),
  /** Position in the vinyl carousel and project list. */
  sortOrder,
  description: text("description"),
  problem: text("problem"),
  role: text("role"),
  result: text("result"),
  skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
  technologies: text("technologies").array().notNull().default(sql`'{}'::text[]`),
  /** Album cover artwork (Vercel Blob URL). Shown exactly as uploaded. */
  coverImageUrl: text("cover_image_url"),
  coverImageAlt: text("cover_image_alt"),
  launchUrl: text("launch_url"),
  launchType: projectLaunchType("launch_type"),
  /** Custom launch button text. Falls back to a default based on launch_type. */
  launchLabel: text("launch_label"),
  ...timestamps,
});

/** Screenshots, artwork and attached files for a project (gatefold left panel). */
export const projectAssets = pgTable("project_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  kind: projectAssetKind("kind").notNull().default("screenshot"),
  url: text("url").notNull(),
  alt: text("alt"),
  caption: text("caption"),
  sortOrder,
  ...timestamps,
});

// ---------------------------------------------------------------------------
// Profile (a single row) — name, tagline, biography, contact email, files
// ---------------------------------------------------------------------------

export const profile = pgTable(
  "profile",
  {
    /** Always 1. There is exactly one profile row. */
    id: integer("id").primaryKey().default(1),
    name: text("name").notNull(),
    tagline: text("tagline"),
    biography: text("biography"),
    careerInterests: text("career_interests"),
    personalInterests: text("personal_interests"),
    musicalBackground: text("musical_background"),
    creativePursuits: text("creative_pursuits"),
    performancePhotoUrl: text("performance_photo_url"),
    performancePhotoAlt: text("performance_photo_alt"),
    resumeUrl: text("resume_url"),
    email: text("email"),
    /** The project the record player opens. Must also be published to appear. */
    featuredProjectId: uuid("featured_project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (table) => [check("profile_single_row", sql`${table.id} = 1`)],
);

export const aboutPhotos = pgTable("about_photos", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  caption: text("caption"),
  sortOrder,
  ...timestamps,
});

/** Posters of your own design hung in the room. `slot` matches a slot id in config/scene.ts. */
export const wallPosters = pgTable("wall_posters", {
  id: uuid("id").primaryKey().defaultRandom(),
  slot: text("slot").notNull().unique(),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  title: text("title"),
  ...timestamps,
});

export const contactLinks = pgTable("contact_links", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: contactLinkKind("kind").notNull().default("other"),
  label: text("label").notNull(),
  url: text("url").notNull(),
  isVisible: boolean("is_visible").notNull().default(true),
  sortOrder,
  ...timestamps,
});

// ---------------------------------------------------------------------------
// Experience and résumé
// ---------------------------------------------------------------------------

export const experienceEntries = pgTable("experience_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: experienceType("type").notNull(),
  organization: text("organization").notNull(),
  role: text("role").notNull(),
  location: text("location"),
  startDate: date("start_date"),
  /** Leave empty and set is_current to true for a role you still hold. */
  endDate: date("end_date"),
  isCurrent: boolean("is_current").notNull().default(false),
  description: text("description"),
  accomplishments: text("accomplishments").array().notNull().default(sql`'{}'::text[]`),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder,
  ...timestamps,
});

export const education = pgTable("education", {
  id: uuid("id").primaryKey().defaultRandom(),
  institution: text("institution").notNull(),
  degree: text("degree"),
  majors: text("majors").array().notNull().default(sql`'{}'::text[]`),
  minors: text("minors").array().notNull().default(sql`'{}'::text[]`),
  graduationYear: integer("graduation_year"),
  /** True while the graduation year is an expected date. */
  isExpectedGraduation: boolean("is_expected_graduation").notNull().default(true),
  coursework: text("coursework").array().notNull().default(sql`'{}'::text[]`),
  honors: text("honors"),
  description: text("description"),
  sortOrder,
  ...timestamps,
});

export const certifications = pgTable("certifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  issuer: text("issuer"),
  issuedOn: date("issued_on"),
  credentialUrl: text("credential_url"),
  sortOrder,
  ...timestamps,
});

export const skills = pgTable("skills", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Groups skills on the Experience page, for example "Analytics" or "Tools". */
  category: text("category"),
  sortOrder,
  ...timestamps,
});

export const achievements = pgTable("achievements", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  achievedOn: date("achieved_on"),
  sortOrder,
  ...timestamps,
});

// ---------------------------------------------------------------------------
// Bookkeeping
// ---------------------------------------------------------------------------

/** Records which seed sets have run, so the seed never re-adds content you deleted. */
export const seedRuns = pgTable("seed_runs", {
  key: text("key").primaryKey(),
  appliedAt: timestamp("applied_at", { withTimezone: true }).notNull().defaultNow(),
});
