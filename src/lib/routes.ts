/**
 * Every section's address, in one place. The navigation bar and the room's
 * interactive objects (config/scene.ts) both point at these, so a section can
 * be renamed or moved without hunting through components.
 */

/** Anchors for the parts of the About page. */
export const aboutSections = {
  experience: "experience",
  contact: "contact",
} as const;

export const routes = {
  home: "/",
  about: "/about",
  /** Experience, education and skills, on the About page. */
  aboutExperience: `/about#${aboutSections.experience}`,
  /** Email and links, on the About page. */
  aboutContact: `/about#${aboutSections.contact}`,
  projects: "/projects",
  project: (slug: string) => `/projects/${slug}`,
  /** Redirects to the featured project chosen in the database. */
  featuredProject: "/featured",
  /** Redirects to the uploaded résumé PDF. */
  resume: "/resume",
} as const;

/** Where the room's interactive objects can lead. */
export type SectionRoute =
  | typeof routes.about
  | typeof routes.aboutExperience
  | typeof routes.aboutContact
  | typeof routes.projects
  | typeof routes.featuredProject;

export const primaryNavigation = [
  { label: "Home", href: routes.home },
  { label: "About", href: routes.about },
  { label: "Projects", href: routes.projects },
  { label: "Contact", href: routes.aboutContact },
] as const;

export const resumeNavigation = { label: "Résumé", href: routes.resume } as const;

/**
 * Addresses that used to be separate pages and now redirect into About.
 * Used by next.config.ts.
 */
export const legacyRedirects = [
  { source: "/experience", destination: routes.aboutExperience },
  { source: "/contact", destination: routes.aboutContact },
] as const;
