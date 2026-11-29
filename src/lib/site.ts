/**
 * The site's public address, used for share previews, the sitemap and
 * canonical links. Set NEXT_PUBLIC_SITE_URL once you have a custom domain;
 * until then the Vercel production address is used automatically.
 */
export function getSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProduction) return new URL(`https://${vercelProduction}`);

  return new URL("http://localhost:3000");
}

export const projectLaunchDefaults = {
  app: "Open the app",
  website: "Visit the website",
  demo: "Try the demo",
  file: "Open the file",
  repository: "View on GitHub",
} as const;

export function launchLabelFor(project: {
  launchLabel: string | null;
  launchType: keyof typeof projectLaunchDefaults | null;
}): string {
  if (project.launchLabel?.trim()) return project.launchLabel.trim();
  if (project.launchType) return projectLaunchDefaults[project.launchType];
  return "Open the project";
}

export const projectStatusLabels = {
  completed: "Completed",
  in_progress: "In the studio",
} as const;
