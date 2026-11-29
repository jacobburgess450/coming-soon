/**
 * A labelled section in the liner-notes layout: label in a narrow left column
 * on wide screens, content on the right.
 */
export function ContentSection({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="grid gap-4 border-b border-rule py-10 last:border-none sm:grid-cols-[13rem_1fr] sm:gap-10 sm:py-12"
    >
      <h2 id={headingId} className="eyebrow !font-body pt-1">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
