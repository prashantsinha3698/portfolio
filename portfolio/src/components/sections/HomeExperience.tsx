"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import TechTag from "@/components/ui/TechTag";
import Head from "@/components/home/Head";
import Moving from "@/components/home/Moving";
import { getLocaleFromPathname, Locale } from "@/locales";

const copy = {
  en: {
    label: "EXPERIENCE",
    title: "Work Experience",
    text: "Practical software development and support on enterprise Salesforce systems at Tata Consultancy Services.",
    period: "January 2020 to December 2022",
    role: "Salesforce Developer / System Engineer",
    kind: "Full-time",
    lead: "I worked as a Salesforce developer supporting enterprise business units: building custom automation, maintaining XML data exchange pipelines, debugging production issues, and deploying tested changes to client environments.",
    tools: "Tools used:",
    more: "VIEW FULL WORK EXPERIENCE",
    areas: [
      { title: "Apex Automation", detail: "Writing triggers, batch jobs, and scheduled classes with unit tests and governor limit checks." },
      { title: "XML and Integrations", detail: "Managing XML generation and data exchange between Salesforce and external business applications." },
      { title: "Bug Fixing & Support", detail: "Investigating user reported defects, identifying root causes, and deploying verified code fixes." },
      { title: "Data and Admin Configuration", detail: "Custom fields, validation rules, Flow updates, and data cleanups using SOQL." },
    ],
  },
  de: {
    label: "ERFAHRUNG",
    title: "Berufserfahrung",
    text: "Praktische Softwareentwicklung und Support für Enterprise-Salesforce-Systeme bei Tata Consultancy Services.",
    period: "Januar 2020 bis Dezember 2022",
    role: "Salesforce-Entwickler / Systems Engineer",
    kind: "Vollzeit",
    lead: "Als Salesforce-Entwickler betreute ich globale Geschäftseinheiten: mit individuellen Automatisierungen, der Pflege von XML-Datenaustausch-Pipelines, dem Debugging von Produktivfehlern und getesteten Releases in Kundenumgebungen.",
    tools: "Werkzeuge:",
    more: "VOLLSTÄNDIGE BERUFSERFAHRUNG ANSEHEN",
    areas: [
      { title: "Apex-Automatisierung", detail: "Entwicklung von Triggern, Batch-Jobs und Scheduled Classes mit Unit-Tests und Governor-Limit-Prüfungen." },
      { title: "XML & Schnittstellen", detail: "Verwaltung der XML-Generierung und des Datenaustauschs zwischen Salesforce und externen Unternehmensanwendungen." },
      { title: "Fehlerbehebung & Support", detail: "Untersuchung gemeldeter Anwenderprobleme, Ursachenanalyse und Bereitstellung verifizierter Code-Korrekturen." },
      { title: "Daten & Administration", detail: "Benutzerdefinierte Felder, Validierungsregeln, Flow-Aktualisierungen und Datenbereinigungen via SOQL." },
    ],
  },
};
const TONES = ["#ecb937", "#5a3fc4", "#c0391e", "#2e6b5b"];

/** A small piece of the production line from the Experience page: one parcel, four stations. */
export default function HomeExperience({ locale }: { locale?: Locale }) {
  const pathname = usePathname();
  const isDe = (locale || getLocaleFromPathname(pathname)) === "de";
  const c = copy[isDe ? "de" : "en"];

  return (
    <Moving id="experience" label={c.title} className="hx" offset={["start 0.45", "end 0.85"]}>
      <Head number="03" label={c.label} title={c.title} text={c.text} />
      <div className="hx-job">
        <div>
          <h3 className="font-display">Tata Consultancy Services</h3>
          <p>{c.role}</p>
          <p className="hx-when">{c.period}<span>{c.kind}</span></p>
        </div>
        <div>
          <p>{c.lead}</p>
          <p className="hx-tools"><span>{c.tools}</span>{["Apex", "SOQL", "Salesforce Flow", "REST APIs", "XML", "Git", "Developer Console"].map((t) => <TechTag key={t} label={t} />)}</p>
        </div>
      </div>
      <div className="hx-line">
        <ol>
          {c.areas.map((a, i) => (
            <li key={a.title} style={{ "--i": i, "--c": TONES[i] } as CSSProperties}>
              <div className="hx-sign">
                <i aria-hidden="true" />
                <h4>{a.title}</h4>
                <p>{a.detail}</p>
              </div>
              <span className="hx-arm" aria-hidden="true" />
            </li>
          ))}
        </ol>
        <div className="hx-belt" aria-hidden="true"><span /></div>
        <div className="hx-run" aria-hidden="true">
          <div className="hx-box">{TONES.map((t, i) => <b key={t} style={{ "--i": i, "--c": t } as CSSProperties} />)}</div>
        </div>
      </div>
      <p className="hm-more">
        <Link href={isDe ? "/de/experience" : "/experience"} className="btn-tactile-secondary"><span>{c.more}</span><ArrowRight size={14} aria-hidden="true" /></Link>
      </p>
    </Moving>
  );
}
