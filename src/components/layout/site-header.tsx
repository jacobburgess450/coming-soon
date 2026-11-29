import Link from "next/link";
import { Suspense } from "react";

import { getProfile } from "@/db/queries/public";
import { routes } from "@/lib/routes";

import { SiteNavigation, SiteNavigationFallback } from "./site-navigation";

export async function SiteHeader() {
  const profile = await getProfile();

  return (
    <header className="relative z-20 border-b border-rule bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href={routes.home}
          className="site-brand font-heading text-xl tracking-tight"
          aria-label={profile ? `${profile.name} — home` : "Home"}
        >
          {profile?.name ?? "Home"}
        </Link>
        <Suspense fallback={<SiteNavigationFallback />}>
          <SiteNavigation />
        </Suspense>
      </div>
    </header>
  );
}
