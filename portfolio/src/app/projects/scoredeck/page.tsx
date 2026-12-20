import type { Metadata } from "next";
import ScoreDeckView from "@/components/views/ScoreDeckView";

export const metadata: Metadata = {
  title: "ScoreDeck Project Case Study | Prashant Sinha",
  description: "Case study for ScoreDeck, a free, open source Mac scoreboard for cricket, football, basketball and Formula 1, built with SwiftUI and WidgetKit by Prashant Sinha.",
  alternates: {
    canonical: "/projects/scoredeck",
    languages: {
      en: "/projects/scoredeck",
      de: "/de/projects/scoredeck",
    },
  },
  openGraph: {
    type: "article",
    locale: "en_IN",
    url: "/projects/scoredeck",
    siteName: "Prashant Sinha",
    title: "ScoreDeck Project Case Study | Prashant Sinha",
    description: "Case study for ScoreDeck, a free, open source Mac scoreboard for cricket, football, basketball and Formula 1, built with SwiftUI and WidgetKit by Prashant Sinha.",
    images: [{ url: "/share/scoredeck.png", width: 1200, height: 630, alt: "ScoreDeck case study" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ScoreDeck Project Case Study | Prashant Sinha",
    description: "Case study for ScoreDeck, a free, open source Mac scoreboard for cricket, football, basketball and Formula 1.",
    images: ["/share/scoredeck.png"],
  },
};

export default function ScoreDeckCaseStudyPage() {
  return <ScoreDeckView locale="en" />;
}
