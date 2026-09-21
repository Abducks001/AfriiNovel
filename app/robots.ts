import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/novels/", "/categories/", "/explore"], disallow: ["/admin/", "/dashboard/", "/publisher/", "/api/", "/auth/", "/read/"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}