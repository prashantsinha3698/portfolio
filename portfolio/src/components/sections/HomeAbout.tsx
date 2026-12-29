"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Head from "@/components/home/Head";
import Moving from "@/components/home/Moving";
import PixelPortrait from "@/components/home/PixelPortrait";
import { getLocaleFromPathname, Locale } from "@/locales";

const copy = {
  en: {
    label: "ABOUT",
    title: "About Me",
    text: "A quick introduction to who I am, how I approach software, and what drives my work.",
    lead: "I like understanding how things work, building small systems to learn, and turning complicated workflows into something easier to use.",
    paragraphs: [
      "My background connects formal electronics engineering with hands on software development at Tata Consultancy Services. There I helped enterprise teams automate processes and integrate Salesforce with external applications.",
      "Outside work, I build my own software projects: ScoreDeck, a free Mac app for live scores, plus OnyxFlow and Quantfolio. Working on these personal projects gives me practical space to explore data pipelines, math models, and software design from the ground up.",
    ],
    portrait: "Pixel portrait of Prashant Sinha",
    how: "How I work",
    notes: [
      { title: "Understand before coding", text: "Taking time to clearly map the requirements and data flow prevents rewriting fragile code later." },
      { title: "Keep systems straightforward", text: "Software that is easy to reason about is much easier to debug, test, and maintain over time." },
      { title: "Learn by building", text: "Building real projects and wrestling with practical edge cases is the fastest way to truly learn." },
    ],
    more: "MORE ABOUT ME AND MY JOURNEY",
  },
  de: {
    label: "ÜBER MICH",
    title: "Über mich",
    text: "Ein kurzer Einblick in meine Person, meine Herangehensweise an Software und was meine Arbeit antreibt.",
    lead: "Ich verstehe gerne, wie Dinge funktionieren, baue kompakte Systeme zum Lernen und verwandle komplexe Abläufe in verständliche Software.",
    paragraphs: [
      "Mein Profil verbindet ein ingenieurwissenschaftliches Studium der Elektronik mit praktischer Softwareentwicklung bei Tata Consultancy Services. Dort unterstützte ich Unternehmensteams bei der Prozessautomatisierung und der Integration von Salesforce mit externen Systemen.",
      "Außerhalb des Berufs entwickle ich eigenständige Softwareprojekte: ScoreDeck, eine kostenlose Mac-App für Live-Spielstände, dazu OnyxFlow und Quantfolio. Diese Projekte bieten mir einen praxisnahen Raum, um Daten-Pipelines, mathematische Modelle und Softwarearchitektur von Grund auf zu vertiefen.",
    ],
    portrait: "Pixelporträt von Prashant Sinha",
    how: "Meine Arbeitsweise",
    notes: [
      { title: "Verstehen vor dem Programmieren", text: "Anforderungen und Datenflüsse vorab präzise zu analysieren, verhindert das spätere Umschreiben instabilen Codes." },
      { title: "Systeme verständlich halten", text: "Software, deren Ablauf sich klar nachvollziehen lässt, ist wesentlich leichter zu testen, zu debuggen und langfristig zu warten." },
      { title: "Lernen durch praktisches Bauen", text: "Echte Projekte zu bauen und sich realen Randfällen zu stellen, ist der schnellste Weg zu echtem technischen Verständnis." },
    ],
    more: "MEHR ÜBER MICH UND MEINEN WERDEGANG",
  },
};

/** The portrait comes into focus while you scroll, and three notes are dealt out under it. */
export default function HomeAbout({ locale }: { locale?: Locale }) {
  const pathname = usePathname();
  const isDe = (locale || getLocaleFromPathname(pathname)) === "de";
  const c = copy[isDe ? "de" : "en"];

  return (
    <Moving id="about" label={c.title} className="ha tone tone-coral" offset={["start 0.4", "end 0.95"]}>
      <Head number="06" label={c.label} title={c.title} text={c.text} />
      <div className="ha-top">
        <PixelPortrait alt={c.portrait} />
        <div>
          <h3 className="font-display">{c.lead}</h3>
          {c.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
      </div>
      <h3 className="ha-how font-display">{c.how}</h3>
      <ul className="ha-notes">
        {c.notes.map((n, i) => (
          <li key={n.title} style={{ "--i": i } as CSSProperties}>
            <h4>{n.title}</h4>
            <p>{n.text}</p>
          </li>
        ))}
      </ul>
      <p className="hm-more">
        <Link href={isDe ? "/de/about" : "/about"} className="btn-tactile-secondary"><span>{c.more}</span><ArrowRight size={14} aria-hidden="true" /></Link>
      </p>
    </Moving>
  );
}
