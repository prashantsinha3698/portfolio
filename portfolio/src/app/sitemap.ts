import type { MetadataRoute } from "next";
import { pages, type PageId } from "@/data/pages";
import { pagePath, shareImage, siteUrl } from "@/lib/meta";

/** Every page in English and German, each pointing at the other. The dates are real content dates (src/data/pages.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (id: PageId, locale: "en" | "de") => siteUrl + pagePath(id, locale).replace(/^\/$/, "");
  return (Object.keys(pages) as PageId[]).flatMap((id) =>
    (["en", "de"] as const).map((locale) => ({
      url: url(id, locale),
      lastModified: pages[id].updated,
      alternates: { languages: { en: url(id, "en"), de: url(id, "de"), "x-default": url(id, "en") } },
      images: [siteUrl + shareImage(id, locale)],
    })),
  );
}
