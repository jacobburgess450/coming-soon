/**
 * Every section's address, in one place. The navigation bar and the room's
 * interactive objects (config/scene.ts) both point at these, so a section can
 * be renamed or moved without hunting through components.
 */

export const routes = {
  home: "/",
  about: "/about",
  projects: "/projects",
  project: (slug: string) => `/projects/${slug}`,
  /** Redirects to the featured project chosen in the database. */
  featuredProject: "/featured",
  experience: "/experience",
  contact: "/contact",
  /** Redirects to the uploaded résumé PDF. */
  resume: "/resume",
} as const;

export type SectionRoute =
  | typeof routes.about
  | typeof routes.projects
  | typeof routes.featuredProject
  | typeof routes.experience
  | typeof routes.contact;

export const primaryNavigation = [
  { label: "Home", href: routes.home },
  { label: "About", href: routes.about },
  { label: "Projects", href: routes.projects },
  { label: "Experience", href: routes.experience },
  { label: "Contact", href: routes.contact },
] as const;

export const resumeNavigation = { label: "Résumé", href: routes.resume } as const;
