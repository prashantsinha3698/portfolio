"use client";

import { useRef } from "react";
import { useScrollAnimation } from "@/components/showcase/scroll";
import "./certificates.css";

const copy = {
  en: {
    title: "Certificates",
    lead: "Industry credentials for configuration, business requirements and Apex development.",
    id: "Credential ID",
    items: [
      { name: "Salesforce Certified Administrator", stamp: "Certified", id: "22807661", done: true, text: "Verified capability in user management, security architecture (OWD, profiles, permission sets), standard and custom objects, record-triggered automation via Flow, and operational platform configuration." },
      { name: "Salesforce Certified Business Analyst", stamp: "Certified", done: true, text: "Covers enterprise discovery, business process mapping, requirements elicitation, user story definition, acceptance criteria, and UAT coordination." },
      { name: "Salesforce Platform Developer I", stamp: "In progress", done: false, text: "Programmatic development covering Apex object-oriented fundamentals, SOQL and SOSL queries, trigger design patterns, and asynchronous execution limits." },
    ],
    ranger: "Trailhead Ranger",
    rangerText: "Official Salesforce Trailhead rank, earned with 100+ badges: modules, hands-on challenges and superbadges.",
  },
  de: {
    title: "Zertifikate",
    lead: "Anerkannte Nachweise für Konfiguration, Anforderungsanalyse und Apex-Entwicklung.",
    id: "Zertifikats-ID",
    items: [
      { name: "Salesforce Certified Administrator", stamp: "Zertifiziert", id: "22807661", done: true, text: "Verifizierte Kompetenz in Benutzermanagement, Sicherheitsarchitektur (OWD, Profile, Berechtigungssätze), Standard- und benutzerdefinierten Objekten, Flow-Automatisierung und operativer Plattformadministration." },
      { name: "Salesforce Certified Business Analyst", stamp: "Zertifiziert", done: true, text: "Umfasst Geschäftsanforderungsanalyse, Prozessmodellierung, User-Story-Definition, Festlegung von Akzeptanzkriterien und Koordination von Benutzerakzeptanztests (UAT)." },
      { name: "Salesforce Platform Developer I", stamp: "In Vorbereitung", done: false, text: "Programmatische Entwicklung: objektorientiertes Apex, SOQL- und SOSL-Abfragen, Entwurfsmuster für Trigger und Management asynchroner Ausführungsgrenzen." },
    ],
    ranger: "Trailhead Ranger",
    rangerText: "Offizieller Salesforce-Trailhead-Rang, erreicht mit 100+ Badges: Module, praktische Aufgaben und Superbadges.",
  },
};

const BADGES = Array.from({ length: 100 }, (_, i) => i);

/** Three certificates that get their stamp as they come into view. The one still in progress keeps an empty circle. */
export default function Certificates({ isDe, id = "certificates" }: { isDe: boolean; id?: string }) {
  const c = copy[isDe ? "de" : "en"];
  const root = useRef<HTMLElement>(null);

  useScrollAnimation(root, ({ gsap }, el) => {
    el.querySelectorAll<HTMLElement>(".ct-card").forEach((card, i) => {
      const stamp = card.querySelector(".ct-stamp");
      gsap.timeline({ scrollTrigger: { trigger: card, start: "top 72%", once: true }, delay: i * 0.16 })
        .from(stamp, { scale: 2.6, opacity: 0, rotation: 24, duration: 0.32, ease: "power4.in" })
        .fromTo(card, { y: 0 }, { y: 5, duration: 0.06, repeat: 1, yoyo: true, ease: "none" });
    });
    gsap.from(el.querySelectorAll(".ct-badges i"), {
      scale: 0, duration: 0.3, ease: "back.out(2)", stagger: { each: 0.008, from: "start" },
      scrollTrigger: { trigger: el.querySelector(".ct-ranger"), start: "top 80%", once: true },
    });
  });

  return (
    <section ref={root} className="container ct" aria-labelledby={id}>
      <h2 id={id} className="font-display">{c.title}</h2>
      <p className="ct-lead">{c.lead}</p>
      <div className="ct-cards">
        {c.items.map((x) => (
          <article key={x.name} className="ct-card" data-done={x.done}>
            <h3 className="font-display">{x.name}</h3>
            <p>{x.text}</p>
            <footer>
              {"id" in x && x.id ? <span><small>{c.id}</small>{x.id}</span> : <span />}
              <b className="ct-stamp font-display">{x.stamp}</b>
            </footer>
          </article>
        ))}
      </div>
      <div className="ct-ranger">
        <div>
          <h3 className="font-display">{c.ranger}</h3>
          <p>{c.rangerText}</p>
        </div>
        <div className="ct-badges" aria-hidden="true">{BADGES.map((i) => <i key={i} />)}</div>
      </div>
    </section>
  );
}
