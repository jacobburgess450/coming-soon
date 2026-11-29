import Link from "next/link";

type Variant = "solid" | "outline";

const variants: Record<Variant, string> = {
  solid: "bg-walnut text-cream hover:bg-forest",
  outline: "border border-walnut text-walnut hover:bg-walnut hover:text-cream",
};

/** A rectangular call-to-action. External links open in a new tab only when asked. */
export function ButtonLink({
  href,
  children,
  variant = "solid",
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  external?: boolean;
}) {
  const className = `inline-flex items-center gap-2 px-5 py-3 text-sm font-medium tracking-wide transition-colors duration-200 ${variants[variant]}`;

  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
        <span aria-hidden>↗</span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
