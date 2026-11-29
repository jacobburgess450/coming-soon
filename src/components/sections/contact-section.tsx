import { CopyEmailButton } from "@/components/sections/copy-email-button";
import { ContentSection } from "@/components/ui/content-section";
import type { PublicContact } from "@/db/queries/public";
import { aboutSections } from "@/lib/routes";

/** Email (with copy button) and professional links. Hidden entirely if there's nothing to show. */
export function ContactSection({ contact }: { contact: PublicContact }) {
  if (!contact.email && contact.links.length === 0) return null;

  return (
    <ContentSection title="Contact" id={aboutSections.contact}>
      {contact.email ? (
        <div>
          <a href={`mailto:${contact.email}`} className="link-underline break-all font-heading text-2xl sm:text-4xl">
            {contact.email}
          </a>
          <div className="mt-6">
            <CopyEmailButton email={contact.email} />
          </div>
        </div>
      ) : null}

      {contact.links.length > 0 ? (
        <ul className={`space-y-3 ${contact.email ? "mt-10" : ""}`}>
          {contact.links.map((link) => (
            <li key={link.id}>
              <a href={link.url} className="link-underline text-xl" target="_blank" rel="noopener noreferrer">
                {link.label}
                <span aria-hidden className="ml-1 text-muted">
                  ↗
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </ContentSection>
  );
}
