import type { Metadata } from "next";

import { EducationSummary } from "@/components/sections/education-summary";
import { ButtonLink } from "@/components/ui/button-link";
import { ContentSection } from "@/components/ui/content-section";
import { PageHeader } from "@/components/ui/page-header";
import { Paragraphs } from "@/components/ui/paragraphs";
import { getExperience, getProfile, type ExperienceType, type PublicExperience } from "@/db/queries/public";
import { formatDateRange, formatMonthYear } from "@/lib/format";

export const metadata: Metadata = {
  title: "Experience",
  description: "Experience, education, skills and résumé.",
  alternates: { canonical: "/experience" },
};

const experienceGroups: { type: ExperienceType; title: string }[] = [
  { type: "professional", title: "Professional experience" },
  { type: "internship", title: "Internships" },
  { type: "entrepreneurial", title: "Entrepreneurial" },
  { type: "leadership", title: "Leadership" },
];

export default async function ExperiencePage() {
  const [experience, profile] = await Promise.all([getExperience(), getProfile()]);

  const skillGroups = groupSkills(experience.skills);
  const coursework = experience.education.flatMap((school) => school.coursework);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <PageHeader eyebrow="Experience" title="Experience & résumé">
        <div className="flex flex-wrap items-center gap-4">
          {profile?.resumeUrl ? (
            <ButtonLink href={profile.resumeUrl} external>
              View résumé (PDF)
            </ButtonLink>
          ) : (
            <p className="text-base">The résumé PDF will be available here soon.</p>
          )}
        </div>
      </PageHeader>

      <div className="mt-4">
        {experienceGroups.map((group) => {
          const entries = experience.entries.filter((entry) => entry.type === group.type);
          if (entries.length === 0) return null;
          return (
            <ContentSection key={group.type} title={group.title} id={group.type}>
              <ol className="space-y-10">
                {entries.map((entry) => (
                  <ExperienceEntry key={entry.id} entry={entry} />
                ))}
              </ol>
            </ContentSection>
          );
        })}

        {experience.education.length > 0 ? (
          <ContentSection title="Education" id="education">
            <ul className="space-y-6">
              {experience.education.map((school) => (
                <li key={school.id}>
                  <p className="font-heading text-2xl">{school.institution}</p>
                  <EducationSummary school={school} />
                  {school.honors ? <p className="mt-2 text-muted">{school.honors}</p> : null}
                  <Paragraphs text={school.description} className="mt-3" />
                </li>
              ))}
            </ul>
          </ContentSection>
        ) : null}

        {coursework.length > 0 ? (
          <ContentSection title="Relevant coursework" id="coursework">
            <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {coursework.map((course) => (
                <li key={course}>{course}</li>
              ))}
            </ul>
          </ContentSection>
        ) : null}

        {experience.certifications.length > 0 ? (
          <ContentSection title="Certifications" id="certifications">
            <ul className="space-y-4">
              {experience.certifications.map((certification) => (
                <li key={certification.id}>
                  <p className="font-medium">
                    {certification.credentialUrl ? (
                      <a
                        href={certification.credentialUrl}
                        className="link-underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {certification.name}
                      </a>
                    ) : (
                      certification.name
                    )}
                  </p>
                  <p className="text-sm text-muted">
                    {[certification.issuer, formatMonthYear(certification.issuedOn)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          </ContentSection>
        ) : null}

        {skillGroups.length > 0 ? (
          <ContentSection title="Skills" id="skills">
            <dl className="space-y-5">
              {skillGroups.map(([category, names]) => (
                <div key={category ?? "general"}>
                  {category ? <dt className="mb-2 text-sm text-muted">{category}</dt> : null}
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {names.map((name) => (
                        <li key={name} className="border border-rule px-3 py-1 text-sm">
                          {name}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </ContentSection>
        ) : null}

        {experience.achievements.length > 0 ? (
          <ContentSection title="Achievements" id="achievements">
            <ul className="space-y-5">
              {experience.achievements.map((achievement) => (
                <li key={achievement.id}>
                  <p className="font-medium">{achievement.title}</p>
                  {achievement.achievedOn ? (
                    <p className="text-sm text-muted">{formatMonthYear(achievement.achievedOn)}</p>
                  ) : null}
                  <Paragraphs text={achievement.description} className="mt-1" />
                </li>
              ))}
            </ul>
          </ContentSection>
        ) : null}
      </div>
    </div>
  );
}

function ExperienceEntry({ entry }: { entry: PublicExperience["entries"][number] }) {
  const dates = formatDateRange(entry.startDate, entry.endDate, entry.isCurrent);
  return (
    <li>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3 className="text-2xl">
          {entry.role}
          <span className="text-muted">, {entry.organization}</span>
        </h3>
        {dates ? <p className="shrink-0 text-sm tabular-nums text-muted">{dates}</p> : null}
      </div>
      {entry.location ? <p className="mt-1 text-sm text-muted">{entry.location}</p> : null}
      <Paragraphs text={entry.description} className="mt-3" />
      {entry.accomplishments.length > 0 ? (
        <ul className="mt-3 max-w-[68ch] list-disc space-y-1.5 pl-5 marker:text-timber">
          {entry.accomplishments.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function groupSkills(skills: PublicExperience["skills"]): [string | null, string[]][] {
  const groups = new Map<string | null, string[]>();
  for (const skill of skills) {
    const key = skill.category?.trim() || null;
    groups.set(key, [...(groups.get(key) ?? []), skill.name]);
  }
  return [...groups.entries()];
}
