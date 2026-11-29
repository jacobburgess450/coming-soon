import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ButtonLink } from "@/components/ui/button-link";
import { PageHeader } from "@/components/ui/page-header";
import { getProfile } from "@/db/queries/public";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Résumé",
  alternates: { canonical: "/resume" },
};

/** /resume opens the uploaded PDF. Until one is uploaded, it explains where to go instead. */
export default async function ResumePage() {
  const profile = await getProfile();
  if (profile?.resumeUrl) redirect(profile.resumeUrl);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <PageHeader eyebrow="Résumé" title="Résumé coming soon">
        <p>The PDF hasn&rsquo;t been uploaded yet. Experience and education are on the Experience page.</p>
      </PageHeader>
      <div className="mt-10">
        <ButtonLink href={routes.experience} variant="outline">
          Go to Experience
        </ButtonLink>
      </div>
    </div>
  );
}
