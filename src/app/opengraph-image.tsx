import { ImageResponse } from "next/og";

import { ShareCard, shareImageSize } from "@/components/og/share-card";
import { getProfile } from "@/db/queries/public";

export const alt = "Portfolio";
export const size = shareImageSize;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const profile = await getProfile();
  return new ImageResponse(
    <ShareCard eyebrow="Portfolio" title={profile?.name ?? "Portfolio"} subtitle={profile?.tagline} />,
    size,
  );
}
