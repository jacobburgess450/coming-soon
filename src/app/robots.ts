import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /admin is added in Phase 4 and should never be indexed.
    rules: { userAgent: "*", allow: "/", disallow: ["/admin"] },
    sitemap: new URL("/sitemap.xml", getSiteUrl()).toString(),
  };
}
