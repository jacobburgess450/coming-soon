/**
 * Layout for generated share-preview (Open Graph) images. Rendered by next/og,
 * which supports a subset of CSS (flexbox only).
 */
import { palette } from "@/config/theme";

export const shareImageSize = { width: 1200, height: 630 };

export function ShareCard({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string | null }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: palette.cream,
        color: palette.walnut,
        fontFamily: "serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: palette.timber }}>
        {eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 96, lineHeight: 1.02 }}>{title}</div>
        {subtitle ? (
          <div style={{ display: "flex", marginTop: 28, fontSize: 36, fontStyle: "italic", color: palette.timber }}>
            {subtitle}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", height: 6, width: 160, background: palette.amber }} />
    </div>
  );
}
