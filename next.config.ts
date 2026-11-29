import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    /**
     * Site content read from the database. Edits made directly in the database
     * (Neon console / Drizzle Studio) appear within about 5 minutes.
     * The Phase 4 dashboard refreshes content instantly with updateTag().
     */
    content: {
      stale: 60 * 5,
      revalidate: 60 * 5,
      expire: 60 * 60 * 24,
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // 75 is the default; 85 is used for the room image, where detail matters.
    qualities: [75, 85],
    remotePatterns: [
      // Files uploaded to Vercel Blob (album covers, photos, posters).
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
