import type { Metadata } from "next";
import { pages, type PageId } from "@/data/pages";
import type { Locale } from "@/locales/types";

/** The address of the site: Vercel's own setting where it is deployed, the real domain everywhere else. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://portfolio.prashantsinha.dev");

export const pagePath = (id: PageId, locale: Locale) => (locale === "de" ? "/de" : "") + pages[id].path || "/";
export const shareImage = (id: PageId, locale: Locale) => `/share/${id}${locale === "de" ? "-de" : ""}.png`;

/** Title, description, both languages and the link preview of a page. */
export function pageMeta(id: PageId, locale: Locale): Metadata {
  const { title, description } = pages[id][locale];
  const full = title.includes("Prashant Sinha") ? title : `${title} | Prashant Sinha`;
  const images = [{ url: shareImage(id, locale), width: 1200, height: 630, alt: full }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: pagePath(id, locale), languages: { en: pagePath(id, "en"), de: pagePath(id, "de"), "x-default": pagePath(id, "en") } },
    openGraph: { type: "website", siteName: "Prashant Sinha", locale: locale === "de" ? "de_DE" : "en_IN", url: pagePath(id, locale), title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
