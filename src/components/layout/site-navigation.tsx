"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";

import { primaryNavigation, resumeNavigation } from "@/lib/routes";

function isActive(pathname: string, href: string) {
  // Links to part of a page (e.g. /about#contact) never mark themselves as the
  // current page; the page's own link does.
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Persistent, unobtrusive navigation. Collapses into a menu on small screens. */
export function SiteNavigation() {
  const pathname = usePathname();
  // The menu remembers which page it was opened on, so it closes itself after navigating.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const open = openOnPath === pathname;
  const menuId = useId();

  return (
    <nav aria-label="Main" className="flex items-center">
      <ul className="hidden items-center gap-7 md:flex">
        {primaryNavigation.map((item) => (
          <li key={item.href}>
            <NavLink href={item.href} active={isActive(pathname, item.href)}>
              {item.label}
            </NavLink>
          </li>
        ))}
        <li>
          <ResumeLink />
        </li>
      </ul>

      <button
        type="button"
        className="-mr-2 px-2 py-2 text-sm font-medium tracking-wide md:hidden"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpenOnPath(open ? null : pathname)}
      >
        {open ? "Close" : "Menu"}
      </button>

      <div
        id={menuId}
        hidden={!open}
        className="nav-dropdown absolute inset-x-0 top-full border-b border-rule bg-background md:hidden"
      >
        <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2 sm:px-6">
          {primaryNavigation.map((item) => (
            <li key={item.href} className="border-b border-rule/60 last:border-none">
              <NavLink
                href={item.href}
                active={isActive(pathname, item.href)}
                className="block py-3 text-base"
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          <li className="py-3">
            <ResumeLink />
          </li>
        </ul>
      </div>
    </nav>
  );
}

/** Static version used while the current path is unknown (prerendering). */
export function SiteNavigationFallback() {
  return (
    <nav aria-label="Main" className="flex items-center">
      <ul className="hidden items-center gap-7 md:flex">
        {primaryNavigation.map((item) => (
          <li key={item.href}>
            <NavLink href={item.href} active={false}>
              {item.label}
            </NavLink>
          </li>
        ))}
        <li>
          <ResumeLink />
        </li>
      </ul>
      <span className="-mr-2 px-2 py-2 text-sm font-medium tracking-wide md:hidden">Menu</span>
    </nav>
  );
}

function NavLink({
  href,
  active,
  className = "",
  children,
}: {
  href: string;
  active: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`text-sm tracking-wide transition-colors duration-200 hover:text-foreground ${
        active ? "text-foreground" : "text-muted"
      } ${className}`}
    >
      <span className={active ? "border-b border-timber pb-0.5" : undefined}>{children}</span>
    </Link>
  );
}

function ResumeLink() {
  return (
    <a
      href={resumeNavigation.href}
      className="resume-link inline-block border border-walnut px-3 py-1.5 text-sm tracking-wide transition-colors duration-200 hover:bg-walnut hover:text-cream"
    >
      {resumeNavigation.label}
    </a>
  );
}
