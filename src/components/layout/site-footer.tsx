import Link from "next/link";

import { getProfile } from "@/db/queries/public";
import { routes } from "@/lib/routes";

export async function SiteFooter() {
  const profile = await getProfile();

  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{profile?.name}</p>
        <Link href={routes.home} className="link-underline">
          Return home
        </Link>
      </div>
    </footer>
  );
}
