import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/meta";

/** Open to every crawler, AI assistants included. A plain-text summary is at /llms.txt. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
