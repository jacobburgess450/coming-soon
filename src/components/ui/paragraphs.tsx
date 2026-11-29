import { toParagraphs } from "@/lib/format";

/** Renders plain text from the database, one <p> per blank-line-separated paragraph. */
export function Paragraphs({ text, className = "" }: { text: string | null; className?: string }) {
  const paragraphs = toParagraphs(text);
  if (paragraphs.length === 0) return null;
  return (
    <div className={`prose-liner max-w-[68ch] text-[1.0625rem] leading-relaxed ${className}`}>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
