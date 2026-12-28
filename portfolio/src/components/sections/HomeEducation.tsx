"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Award, BookOpen, Cpu, GraduationCap } from "lucide-react";
import Head from "@/components/home/Head";
import Moving from "@/components/home/Moving";
import { getLocaleFromPathname, Locale } from "@/locales";

const ICONS = [GraduationCap, Cpu, BookOpen, Award];

const copy = {
  en: {
    label: "EDUCATION",
    title: "Education & Credentials",
    text: "Formal engineering degree, vocational embedded systems training, and verified Salesforce credentials.",
    more: "VIEW COMPLETE EDUCATION DETAILS",
    chips: [
      { tag: "2015 - 2019", name: "B.E. in Electronics & Telecom", from: "New Government Engineering College, Raipur", text: "Core mathematics, digital electronics, microprocessors, and communications theory." },
      { tag: "Vocational", name: "Embedded Systems & IoT", from: "TechnoScripts Pune (ISO 9001:2015)", text: "Hands on training in embedded C, ARM microcontroller architecture, and sensors." },
      { tag: "Academic labs", name: "Hardware Lab Exposure", from: "Practical laboratory work", text: "Prototyping on microcontrollers (8051, PIC, ARM), oscilloscopes, and logic circuits." },
      { tag: "Verified credential", name: "Salesforce Administrator", from: "Salesforce Certified Administrator", text: "Platform configuration, security models, user management, and Flow automation." },
    ],
  },
  de: {
    label: "STUDIUM",
    title: "Studium & Qualifikationen",
    text: "Ingenieurwissenschaftliches Studium, fachspezifische Weiterbildung in eingebetteten Systemen und verifizierte Salesforce-Zertifizierung.",
    more: "VOLLSTÄNDIGE STUDIENDETAILS ANSEHEN",
    chips: [
      { tag: "2015 - 2019", name: "B.E. in Elektronik & Telekommunikation", from: "New Government Engineering College, Raipur", text: "Mathematische Grundlagen, Digitalelektronik, Mikroprozessoren und nachrichtentechnische Signaltheorie." },
      { tag: "Berufliche Weiterbildung", name: "Eingebettete Systeme & IoT", from: "TechnoScripts Pune (ISO 9001:2015)", text: "Praxisorientierte Ausbildung in Embedded C, ARM-Mikrocontroller-Architektur und Sensortechnik." },
      { tag: "Akademische Labore", name: "Praktische Laborerfahrung", from: "28 Praktika im Vollzeitstudium", text: "Prototyping auf Mikrocontrollern (8051, PIC, ARM), Oszilloskopen und Logikschaltungen." },
      { tag: "Offizielles Zertifikat", name: "Salesforce Administrator", from: "Salesforce Certified Administrator", text: "Plattform-Konfiguration, Sicherheitsarchitektur, Benutzerverwaltung und Flow-Automatisierung." },
    ],
  },
};

/** A circuit board: the current runs from the degree to the certificate and switches each chip on. */
export default function HomeEducation({ locale }: { locale?: Locale }) {
  const pathname = usePathname();
  const isDe = (locale || getLocaleFromPathname(pathname)) === "de";
  const c = copy[isDe ? "de" : "en"];

  return (
    <Moving id="education" label={c.title} className="he" offset={["start 0.55", "end 0.85"]}>
      <Head number="05" label={c.label} title={c.title} text={c.text} />
      <div className="he-board">
        <span className="he-trace" aria-hidden="true"><i /></span>
        <ol>
          {c.chips.map((chip, i) => {
            const Icon = ICONS[i];
            return (
              <li key={chip.name} style={{ "--i": i } as CSSProperties}>
                <span className="he-led" aria-hidden="true" />
                <div className="he-chip">
                  <p className="he-tag"><Icon size={18} aria-hidden="true" />{chip.tag}</p>
                  <h3>{chip.name}</h3>
                  <p className="he-from">{chip.from}</p>
                  <p>{chip.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="hm-more">
        <Link href={isDe ? "/de/education" : "/education"} className="btn-tactile-secondary"><span>{c.more}</span><ArrowRight size={14} aria-hidden="true" /></Link>
      </p>
    </Moving>
  );
}
