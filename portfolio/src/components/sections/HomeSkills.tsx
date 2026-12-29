"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getLocaleFromPathname, Locale } from "@/locales";
import Head from "@/components/home/Head";
import Moving from "@/components/home/Moving";

interface HomeSkillsProps {
  locale?: Locale;
}

const TONES = ["#ecb937", "#c0391e", "#5a3fc4", "#2e6b5b"];

/** The keyboard from the Skills page, flat: it stands up as you scroll and types itself through once. */
export default function HomeSkills({ locale }: HomeSkillsProps) {
  const pathname = usePathname();
  const activeLocale = locale || getLocaleFromPathname(pathname);
  const isDe = activeLocale === "de";

  const skillGroups = isDe
    ? [
        {
          title: "Salesforce",
          summary: "Professionelle Kernkompetenz",
          items: ["Apex-Klassen & Trigger", "Batch- & Scheduled-Jobs", "SOQL-Abfragen", "Flow-Automatisierung", "Plattform-Administration", "Sicherheits- & Freigabekonzepte"],
        },
        {
          title: "Integration & Schnittstellen",
          summary: "Datenaustausch & Systemanbindung",
          items: ["REST-API-Endpunkte", "XML-Daten-Pipelines", "Webhooks", "JSON-Serialisierung", "Systemsynchronisation", "Postman API-Tests"],
        },
        {
          title: "Entwicklungswerkzeuge",
          summary: "Workflows & Versionskontrolle",
          items: ["Git-Versionskontrolle", "GitHub-Workflows", "Bash & Terminal", "Docker (Grundkenntnisse)", "CI/CD-Pipelines"],
        },
        {
          title: "Programmierung & Systeme",
          summary: "Eigene Projekte & Datenverarbeitung",
          items: ["Python (Anwendungssicher)", "JavaScript (Anwendungssicher)", "Automatisierungsskripte", "Datenverarbeitung & Caching"],
        },
      ]
    : [
        {
          title: "Salesforce",
          summary: "Professional core capability",
          items: ["Apex Classes & Triggers", "Batch & Scheduled Jobs", "SOQL Queries", "Flow Automation", "Platform Administration", "Security & Sharing"],
        },
        {
          title: "Integration & APIs",
          summary: "Data exchange & connectivity",
          items: ["REST API Endpoints", "XML Data Pipelines", "Webhooks", "JSON Serialization", "System Synchronization", "Postman Testing"],
        },
        {
          title: "Development Tools",
          summary: "Workflows & version control",
          items: ["Git Version Control", "GitHub Workflows", "Bash & Terminal", "Docker (Basic)", "CI and CD Pipelines"],
        },
        {
          title: "Programming",
          summary: "Personal projects & scripts",
          items: ["Python (Working knowledge)", "JavaScript (Working knowledge)", "Automation Scripts", "Data Handling"],
        },
      ];

  const total = skillGroups.reduce((n, g) => n + g.items.length + 1, 0);
  // Which key of the whole keyboard a row starts with: the wave runs through all of them in order.
  const starts = skillGroups.map((_, i) => skillGroups.slice(0, i).reduce((n, g) => n + g.items.length + 1, 0));

  return (
    <Moving id="skills" label={isDe ? "Kenntnisse" : "Skills"} className="hk tone tone-lavender" offset={["start 0.75", "end 0.95"]}>
      <Head
        number="04"
        label={isDe ? "KENNTNISSE" : "SKILLS"}
        title={isDe ? "Praktische Kenntnisse" : "Practical Skills"}
        text={isDe
          ? "Technologien, mit denen ich beruflich gearbeitet habe, sowie Werkzeuge meiner eigenständigen Softwareprojekte."
          : "Technologies I have worked with professionally and tools I use in personal software projects."}
      />
      <div className="hk-room">
        <div className="hk-board" style={{ "--n": total } as CSSProperties}>
          {skillGroups.map((group, row) => (
            <div key={group.title} className="hk-row" style={{ "--c": TONES[row] } as CSSProperties}>
              <div className="hk-key hk-name" style={{ "--k": starts[row] } as CSSProperties}><h3>{group.title}</h3><p>{group.summary}</p></div>
              <ul>
                {group.items.map((item, i) => <li key={item} className="hk-key" style={{ "--k": starts[row] + i + 1 } as CSSProperties}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className="hm-more">
        <Link href={isDe ? "/de/skills" : "/skills"} className="btn-tactile-secondary">
          <span>{isDe ? "VOLLSTÄNDIGE KOMPETENZÜBERSICHT ANSEHEN" : "VIEW DETAILED SKILLS BREAKDOWN"}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </p>
    </Moving>
  );
}
