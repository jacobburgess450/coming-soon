import Image from "next/image";

/**
 * A project's album cover, always square. Uploaded artwork is shown exactly as
 * provided — no text or graphics are drawn over it. Until artwork exists, a
 * plain placeholder sleeve is shown.
 */
export function AlbumCover({
  src,
  alt,
  title,
  sizes,
  priority = false,
}: {
  src: string | null;
  alt: string | null;
  title: string;
  sizes: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className="relative aspect-square w-full overflow-hidden bg-surface shadow-[0_1px_2px_rgba(59,43,33,0.25),0_8px_24px_-12px_rgba(59,43,33,0.45)]">
        <Image
          src={src}
          alt={alt ?? `Album cover for ${title}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Placeholder cover for ${title}. Artwork coming soon.`}
      className="relative flex aspect-square w-full items-center justify-center bg-placeholder/60 shadow-[0_1px_2px_rgba(59,43,33,0.2)]"
    >
      {/* A faint record ring so the placeholder reads as a sleeve, not finished artwork. */}
      <div className="aspect-square w-3/5 rounded-full border border-walnut/15" />
      <div className="absolute aspect-square w-[14%] rounded-full border border-walnut/15" />
    </div>
  );
}
