import { pages, type PageId } from "@/data/pages";
import { profile } from "@/data/profile";
import { pagePath, shareImage, siteUrl } from "@/lib/meta";
import { MAIN_SITE, SCOREDECK_PAGE } from "@/lib/scoredeck";
import type { Locale } from "@/locales/types";

/** Structured data (schema.org) for search engines and AI assistants. Facts only, the same as on the pages. */

/** The same id as on the main site, so both sites describe one person. */
const PERSON_ID = `${MAIN_SITE}/#person`;
const WEBSITE_ID = `${siteUrl}/#website`;

export const siteLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Prashant Sinha",
      jobTitle: "Salesforce Developer",
      description: "Salesforce developer based in Raipur, India. Three years of enterprise Salesforce development and integrations at Tata Consultancy Services.",
      url: siteUrl,
      image: `${siteUrl}/icon.png`,
      email: `mailto:${profile.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Raipur", addressCountry: "IN" },
      knowsAbout: ["Salesforce", "Apex", "SOQL", "Salesforce Flow", "REST APIs", "Python", "Swift"],
      alumniOf: { "@type": "CollegeOrUniversity", name: "New Government Engineering College, Raipur" },
      hasCredential: { "@type": "EducationalOccupationalCredential", name: "Salesforce Certified Administrator", credentialCategory: "certification" },
      sameAs: [MAIN_SITE, profile.linkedin, profile.github, profile.codewars],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "Prashant Sinha: portfolio",
      url: siteUrl,
      description: pages.home.en.description,
      inLanguage: ["en", "de"],
      publisher: { "@id": PERSON_ID },
    },
  ],
};

const types: Partial<Record<PageId, string>> = { home: "ProfilePage", about: "ProfilePage", projects: "CollectionPage", contact: "ContactPage" };
const projectIds = ["scoredeck", "onyxflow", "quantfolio"] as const;
type ProjectId = (typeof projectIds)[number];

/** What each case study is about. */
const subjects: Record<ProjectId, object> = {
  scoredeck: { "@type": "SoftwareApplication", "@id": `${SCOREDECK_PAGE}#app`, name: "ScoreDeck", url: SCOREDECK_PAGE, applicationCategory: "SportsApplication", operatingSystem: "macOS 15 or later", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
  onyxflow: { "@type": "CreativeWork", name: "OnyxFlow", creativeWorkStatus: "In development", creator: { "@id": PERSON_ID } },
  quantfolio: { "@type": "SoftwareSourceCode", name: "Quantfolio", codeRepository: `${profile.github}/quantfolio`, programmingLanguage: "Python", author: { "@id": PERSON_ID } },
};

export function pageLd(id: PageId, locale: Locale) {
  const url = (p: PageId) => siteUrl + pagePath(p, locale).replace(/^\/$/, "");
  const project = projectIds.find((p) => p === id);
  const trail: PageId[] = id === "home" ? [] : project ? ["home", "projects", id] : ["home", id];
  const name = (p: PageId) => (p === "home" ? (locale === "de" ? "Startseite" : "Home") : pages[p][locale].title);
  const type = types[id] ?? "WebPage";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": project ? "Article" : type,
        "@id": url(id),
        url: url(id),
        ...(project ? { headline: pages[id][locale].title, mainEntityOfPage: url(id) } : { name: pages[id][locale].title }),
        description: pages[id][locale].description,
        image: siteUrl + shareImage(id, locale),
        inLanguage: locale,
        dateModified: pages[id].updated,
        author: { "@type": "Person", "@id": PERSON_ID, name: "Prashant Sinha", url: siteUrl },
        isPartOf: { "@id": WEBSITE_ID },
        ...(project ? { about: subjects[project] } : {}),
        ...(type === "ProfilePage" || type === "ContactPage" ? { mainEntity: { "@id": PERSON_ID } } : {}),
        ...(id === "projects"
          ? { mainEntity: { "@type": "ItemList", itemListElement: projectIds.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: pages[p][locale].title, url: url(p) })) } }
          : {}),
      },
      ...(trail.length ? [{ "@type": "BreadcrumbList", itemListElement: trail.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: name(p), item: url(p) })) }] : []),
    ],
  };
}
