import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-24 sm:px-6">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-5xl leading-[1.05] sm:text-7xl">This track isn&rsquo;t on the record.</h1>
      <p className="mt-6 max-w-xl text-lg text-muted">
        The page you were looking for doesn&rsquo;t exist or has moved.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <ButtonLink href={routes.home}>Return home</ButtonLink>
        <ButtonLink href={routes.projects} variant="outline">
          Browse projects
        </ButtonLink>
      </div>
    </div>
  );
}
