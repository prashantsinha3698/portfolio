import { getTranslation } from "@/locales";
import { pages } from "@/data/pages";
import { profile } from "@/data/profile";

/** /llms.txt (format: https://llmstxt.org), built from the same text as the pages. */
export const dynamic = "force-static";

const SITE = "https://portfolio.prashantsinha.dev";
const MAIN = "https://www.prashantsinha.dev";

export function GET() {
  const t = getTranslation("en");
  const p = t.projectsPage;
  const lines = [
    "# Prashant Sinha: portfolio",
    "",
    `> ${pages.home.en.description}`,
    "",
    `Prashant Sinha is a Salesforce developer based in ${profile.location}. He spent three years on Salesforce at Tata Consultancy Services. ` +
      `This site covers his projects, experience, skills and education. His notes, free learning roadmaps and free apps are on ${MAIN}.`,
    "",
    "## Pages",
    "",
    `- [Home](${SITE}/): Overview, featured projects, experience, skills and contact.`,
    `- [Projects](${SITE}/projects): ${p.headerDescription}`,
    `- [Experience](${SITE}/experience): Salesforce work at Tata Consultancy Services from 2020 to 2022, shown as a production line you scroll through.`,
    `- [Skills](${SITE}/skills): Technologies, platforms, tools and certifications.`,
    `- [Education](${SITE}/education): Engineering degree, coursework and certifications.`,
    `- [About](${SITE}/about): Background, story and how he works, including his free Mac app ScoreDeck.`,
    `- [Contact](${SITE}/contact): Write him a letter about a role, a project or his work. It opens as an email.`,
    `- [Résumé](${SITE}${profile.resumeUrl}): PDF.`,
    "",
    "## Projects",
    "",
    `- [ScoreDeck](${SITE}/projects/scoredeck): ${p.card3Tagline}. ${p.card3Desc} App page: ${MAIN}/apps/score-deck. Source: https://github.com/prashantsinha3698/score-deck.`,
    `- [OnyxFlow](${SITE}/projects/onyxflow): ${p.card1Tagline}. ${p.card1Desc}`,
    `- [Quantfolio](${SITE}/projects/quantfolio): ${p.card2Tagline}. ${p.card2Desc} Source: https://github.com/prashantsinha3698/quantfolio.`,
    "",
    "## Contact",
    "",
    `- [Email](mailto:${profile.email}): ${profile.email}`,
    `- [LinkedIn](${profile.linkedin}): Professional profile.`,
    `- [GitHub](${profile.github}): Public repositories.`,
    "",
    "## Optional",
    "",
    `- [German version](${SITE}/de): Every page is also in German under /de.`,
    `- [prashantsinha.dev](${MAIN}): Notes, learning roadmaps and free apps.`,
    `- [Sitemap](${SITE}/sitemap.xml): Every page in English and German.`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
