import type { Metadata } from "next";
import Image from "next/image";

import { ContactSection } from "@/components/sections/contact-section";
import { ExperienceSections } from "@/components/sections/experience-sections";
import { ButtonLink } from "@/components/ui/button-link";
import { ContentSection } from "@/components/ui/content-section";
import { PageHeader } from "@/components/ui/page-header";
import { Paragraphs } from "@/components/ui/paragraphs";
import { getAboutPhotos, getContact, getExperience, getProfile } from "@/db/queries/public";
import { hasText } from "@/lib/format";
import { aboutSections, routes } from "@/lib/routes";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: "About",
    description: profile?.tagline ?? undefined,
    alternates: { canonical: routes.about },
  };
}

/**
 * About — background, experience, education, skills and contact on one page
 * (SPEC.md Sections 6–8). Shareable links: /about#experience, /about#contact.
 */
export default async function AboutPage() {
  const [profile, photos, experience, contact] = await Promise.all([
    getProfile(),
    getAboutPhotos(),
    getExperience(),
    getContact(),
  ]);

  if (!profile) return null;
  const hasContact = Boolean(contact.email) || contact.links.length > 0;

  return (
    <article className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <PageHeader eyebrow="About" title={profile.name}>
        {profile.tagline ? <p className="font-heading italic">{profile.tagline}</p> : null}
        {profile.resumeUrl || hasContact ? (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {profile.resumeUrl ? (
              <ButtonLink href={profile.resumeUrl} external>
                View résumé (PDF)
              </ButtonLink>
            ) : null}
            {hasContact ? (
              <ButtonLink href={routes.aboutContact} variant="outline">
                Get in touch
              </ButtonLink>
            ) : null}
          </div>
        ) : null}
      </PageHeader>

      {profile.performancePhotoUrl ? (
        <figure className="mt-12">
          <div className="relative aspect-[3/2] w-full overflow-hidden bg-surface">
            <Image
              src={profile.performancePhotoUrl}
              alt={profile.performancePhotoAlt ?? `${profile.name} performing`}
              fill
              preload
              sizes="(min-width: 1152px) 1104px, 100vw"
              className="object-cover"
            />
          </div>
        </figure>
      ) : null}

      <div className="mt-4">
        {hasText(profile.biography) ? (
          <ContentSection title="Biography" id="biography">
            <Paragraphs text={profile.biography} className="text-lg" />
          </ContentSection>
        ) : null}

        {/* Target of /about#experience */}
        {/* Restores the divider under its last section, which ContentSection drops for the last child. */}
        <div id={aboutSections.experience} className="scroll-mt-6 [&>section:last-child]:border-b">
          <ExperienceSections experience={experience} />
        </div>

        {hasText(profile.careerInterests) ? (
          <ContentSection title="Career interests" id="career-interests">
            <Paragraphs text={profile.careerInterests} />
          </ContentSection>
        ) : null}

        {hasText(profile.musicalBackground) ? (
          <ContentSection title="Music" id="music">
            <Paragraphs text={profile.musicalBackground} />
          </ContentSection>
        ) : null}

        {hasText(profile.creativePursuits) ? (
          <ContentSection title="Creative & entrepreneurial" id="creative">
            <Paragraphs text={profile.creativePursuits} />
          </ContentSection>
        ) : null}

        {hasText(profile.personalInterests) ? (
          <ContentSection title="Personal interests" id="personal-interests">
            <Paragraphs text={profile.personalInterests} />
          </ContentSection>
        ) : null}

        {photos.length > 0 ? (
          <ContentSection title="Photographs" id="photographs">
            <ul className="grid gap-6 sm:grid-cols-2">
              {photos.map((photo) => (
                <li key={photo.url}>
                  <figure>
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                      <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                    </div>
                    {photo.caption ? <figcaption className="mt-2 text-sm text-muted">{photo.caption}</figcaption> : null}
                  </figure>
                </li>
              ))}
            </ul>
          </ContentSection>
        ) : null}

        <ContactSection contact={contact} />
      </div>
    </article>
  );
}
