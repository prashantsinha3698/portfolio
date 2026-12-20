import type { Metadata } from "next";
import ScoreDeckView from "@/components/views/ScoreDeckView";

export const metadata: Metadata = {
  title: "ScoreDeck Fallstudie | Prashant Sinha",
  description: "Fallstudie zu ScoreDeck, einer kostenlosen Open-Source-Anzeigetafel für Cricket, Fußball, Basketball und Formel 1 auf dem Mac, entwickelt mit SwiftUI und WidgetKit von Prashant Sinha.",
  alternates: {
    canonical: "/de/projects/scoredeck",
    languages: {
      en: "/projects/scoredeck",
      de: "/de/projects/scoredeck",
    },
  },
  openGraph: {
    type: "article",
    locale: "de_DE",
    url: "/de/projects/scoredeck",
    siteName: "Prashant Sinha",
    images: [{ url: "/share/scoredeck-de.png", width: 1200, height: 630, alt: "ScoreDeck Fallstudie" }],
    title: "ScoreDeck Fallstudie | Prashant Sinha",
    description: "Fallstudie zu ScoreDeck, einer kostenlosen Open-Source-Anzeigetafel für Cricket, Fußball, Basketball und Formel 1 auf dem Mac, entwickelt mit SwiftUI und WidgetKit von Prashant Sinha.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScoreDeck Fallstudie | Prashant Sinha",
    description: "Fallstudie zu ScoreDeck, einer kostenlosen Open-Source-Anzeigetafel für Cricket, Fußball, Basketball und Formel 1 auf dem Mac.",
    images: ["/share/scoredeck-de.png"],
  },
};

export default function GermanScoreDeckCaseStudyPage() {
  return <ScoreDeckView locale="de" />;
}
