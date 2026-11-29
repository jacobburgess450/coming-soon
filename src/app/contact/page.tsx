import type { Metadata } from "next";

import { CopyEmailButton } from "@/components/sections/copy-email-button";
import { ContentSection } from "@/components/ui/content-section";
import { PageHeader } from "@/components/ui/page-header";
import { getContact } from "@/db/queries/public";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email and professional profiles.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const contact = await getContact();
  const hasAnything = Boolean(contact.email) || contact.links.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <PageHeader eyebrow="Contact" title="Get in touch" />

      {!hasAnything ? (
        <p className="mt-12 text-muted">Contact details will be added soon.</p>
      ) : (
        <div className="mt-4">
          {contact.email ? (
            <ContentSection title="Email" id="email">
              <a
                href={`mailto:${contact.email}`}
                className="link-underline break-all font-heading text-2xl sm:text-4xl"
              >
                {contact.email}
              </a>
              <div className="mt-6">
                <CopyEmailButton email={contact.email} />
              </div>
            </ContentSection>
          ) : null}

          {contact.links.length > 0 ? (
            <ContentSection title="Elsewhere" id="links">
              <ul className="space-y-3">
                {contact.links.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      className="link-underline text-xl"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                      <span aria-hidden className="ml-1 text-muted">
                        ↗
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </ContentSection>
          ) : null}
        </div>
      )}
    </div>
  );
}
