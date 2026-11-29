import { FadeIn } from "./fade-in";

/** Title block at the top of each section page. */
export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <FadeIn className="border-b border-rule pb-10 sm:pb-14">
      {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
      <h1 className="text-4xl leading-[1.05] sm:text-6xl">{title}</h1>
      {children ? <div className="mt-5 max-w-2xl text-lg text-muted">{children}</div> : null}
    </FadeIn>
  );
}
