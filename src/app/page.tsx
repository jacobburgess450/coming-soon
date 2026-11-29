import Link from "next/link";

import { FadeIn } from "@/components/ui/fade-in";
import { getProfile } from "@/db/queries/public";
import { routes } from "@/lib/routes";

/**
 * Interim homepage (Phase 1). Phase 2 replaces the body of this page with the
 * interactive listening room; the name and tagline stay database-driven.
 */
const sections = [
  { href: routes.about, label: "About", note: "Background and interests" },
  { href: routes.projects, label: "Projects", note: "Things I've built" },
  { href: routes.experience, label: "Experience", note: "Experience, education and résumé" },
  { href: routes.contact, label: "Contact", note: "Get in touch" },
] as const;

export default async function HomePage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
      <FadeIn>
        <h1 className="text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">{profile?.name}</h1>
        {profile?.tagline ? (
          <p className="mt-6 max-w-2xl font-heading text-xl italic text-muted sm:text-2xl">
            {profile.tagline}
          </p>
        ) : null}
      </FadeIn>

      <FadeIn delay={0.12} className="mt-16 sm:mt-24">
        <ol className="border-t border-walnut">
          {sections.map((section, index) => (
            <li key={section.href} className="border-b border-rule">
              <Link
                href={section.href}
                className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 py-5 sm:grid-cols-[3rem_14rem_1fr] sm:py-6"
              >
                <span className="text-sm tabular-nums text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-heading text-2xl transition-colors duration-200 group-hover:text-timber sm:text-3xl">
                  {section.label}
                </span>
                <span className="col-start-2 mt-1 text-sm text-muted sm:col-start-3 sm:mt-0">
                  {section.note}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted">The interactive listening room is on its way.</p>
      </FadeIn>
    </div>
  );
}
