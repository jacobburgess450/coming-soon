import { joinList } from "@/lib/format";

/** Degree, majors, minors and graduation year as short lines. Empty values are hidden. */
export function EducationSummary({
  school,
}: {
  school: {
    degree: string | null;
    majors: string[];
    minors: string[];
    graduationYear: number | null;
    isExpectedGraduation: boolean;
  };
}) {
  const lines = [
    school.degree,
    school.majors.length > 0
      ? `${school.majors.length > 1 ? "Majors" : "Major"}: ${joinList(school.majors)}`
      : null,
    school.minors.length > 0
      ? `${school.minors.length > 1 ? "Minors" : "Minor"}: ${joinList(school.minors)}`
      : null,
    school.graduationYear
      ? `${school.isExpectedGraduation ? "Expected graduation" : "Graduated"} ${school.graduationYear}`
      : null,
  ].filter(Boolean);

  if (lines.length === 0) return null;
  return (
    <ul className="mt-2 space-y-1 text-muted">
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}
