import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import type { CSSProperties } from "react";
import Footer from "@/components/layout/Footer";
import PageHeader from "@/components/ui/PageHeader";
import TechTag from "@/components/ui/TechTag";
import ProductionLine, { type Job, type Role } from "@/components/play/ProductionLine";
import PunchCard from "@/components/play/PunchCard";
import { profile } from "@/data/profile";
import { getTranslation, Locale } from "@/locales";

interface ExperienceViewProps {
  locale: Locale;
}

export default function ExperienceView({ locale }: ExperienceViewProps) {
  const t = getTranslation(locale);
  const e = t.experiencePage;
  const isDe = locale === "de";

  const role1Deliverables = isDe
    ? [
        {
          sign: "XML-Pipeline",
          title: "Automatisierte Opportunity-zu-Fertigung XML-Pipeline",
          desc: "Entwicklung einer automatisierten REST-Integration für gewonnene Opportunities (Closed-Won), die XML-Metadaten generierte und direkt an Server der Fertigungslinien übertrug, was manuelle Datenerfassungsverzögerungen vollständig beseitigte.",
        },
        {
          sign: "Batch-Rollups",
          title: "Asynchrone Batch-Rollup-Verarbeitung",
          desc: "Implementierung von Batch-Apex-Klassen zur Neuberechnung komplexer finanzieller Quote-to-Account-Rollups über Zehntausende Datensätze hinweg unter strikter Einhaltung der Salesforce Governor Limits.",
        },
        {
          sign: "Nachtjob",
          title: "Geplante Systemgesundheits- und Datenbereinigungsjobs",
          desc: "Konfiguration nächtlicher Scheduled-Apex-Jobs zur Überprüfung der Datenhygiene, Erkennung verwaister Datensätze und Markierung von Statusdiskrepanzen in lastarmen Betriebsfenstern.",
        },
        {
          sign: "Störfall",
          title: "Behebung kritischer Produktionsvorfälle",
          desc: "Lokalisierung und Behebung eines dringlichen Rundungsfehlers bei Fremdwährungs-XML-Payloads in Multiwährungs-Opportunity-Warteschlangen, wodurch der Pipeline-Durchsatz innerhalb von 24 Stunden wiederhergestellt wurde.",
        },
      ]
    : [
        {
          sign: "XML pipeline",
          title: "Opportunity to Manufacturing XML Pipeline",
          desc: "Engineered an automated REST integration triggered on closed-won Opportunity records that assembled XML metadata and transmitted it directly to legacy manufacturing line servers, eliminating manual data entry delays.",
        },
        {
          sign: "Batch rollups",
          title: "Asynchronous Batch Rollups",
          desc: "Wrote Batch Apex classes to recalculate complex Quote-to-Account financial rollups across thousands of records without hitting governor limits.",
        },
        {
          sign: "Night job",
          title: "Scheduled Health and Data Cleansing",
          desc: "Scheduled nightly Apex jobs to scan data hygiene, identify orphaned records, and flag status discrepancies during low-traffic windows.",
        },
        {
          sign: "Incident",
          title: "Production Incident Recovery",
          desc: "Isolated and resolved an emergency XML currency rounding failure affecting multi-currency Opportunity queues, restoring pipeline throughput within 24 hours.",
        },
      ];

  const role2Deliverables = isDe
    ? [
        {
          sign: "Regeln und Trigger",
          title: "Wartung von Apex-Controllern und Trigger-Logik",
          desc: "Erstellung und Pflege von Apex-Klassen sowie Trigger-Logiken zur Durchsetzung von Feldvalidierungsregeln und mehrstufigen betriebswirtschaftlichen Genehmigungsprozessen.",
        },
        {
          sign: "Eigene Seiten",
          title: "Individuelle Visualforce-Seiten",
          desc: "Entwicklung maßgeschneiderter Visualforce-Seiten und Controller-Erweiterungen für regionale Vertriebsleiter zur Einsichtnahme offener Kundensalden-Berichte.",
        },
        {
          sign: "Support",
          title: "Azure Cloud L2/L3-Betriebssupport",
          desc: "Einhaltung einer 98-prozentigen SLA-Quote bei der Lösung von Produktiv-Supporttickets rund um Cloud-Infrastruktur, Benutzerberechtigungen und Datenfeeds.",
        },
        {
          sign: "Release",
          title: "UAT-Koordination und Release-Deployment",
          desc: "Erstellung von Testskripten, Validierung von Deployment-Paketen in Sandbox-Umgebungen und Durchführung geplanter Produktions-Change-Sets.",
        },
      ]
    : [
        {
          sign: "Rules and triggers",
          title: "Apex Controller and Trigger Maintenance",
          desc: "Wrote and maintained Apex classes and trigger logic to enforce field validation rules and business approval processes.",
        },
        {
          sign: "Custom pages",
          title: "Custom Visualforce Pages",
          desc: "Built custom Visualforce pages and controller extensions for regional sales leads to view pending customer balance reports.",
        },
        {
          sign: "Support",
          title: "Azure Cloud L2/L3 Support",
          desc: "Maintained 98% SLA compliance resolving production support tickets spanning cloud infrastructure, user permissions, and data feeds.",
        },
        {
          sign: "Release",
          title: "UAT and Release Deployment",
          desc: "Prepared test scripts, validated deployment packages in sandbox environments, and executed planned production change sets.",
        },
      ];

  const role1Tech = ["Apex Triggers", "Batch Apex", "Scheduled Apex", "SOQL / SOSL", "REST APIs", "XML Payloads", "FlexDeploy", "Gearset CI/CD"];
  const role2Tech = ["Apex", "SOQL", "Visualforce", "Sales Cloud", "Service Cloud", "Azure Support", "Git"];

  const asRole = (r: Pick<typeof e.role1, "roleTitle" | "period" | "account" | "region">, years: string, jobs: Job[]): Role => ({ title: r.roleTitle, period: r.period, years, account: r.account, region: r.region, jobs });
  const later = asRole(e.role1, "2022", role1Deliverables);
  const earlier = asRole(e.role2, "2020 - 2021", role2Deliverables);
  const sheets = [
    { ...later, text: e.role1, tech: role1Tech, from: 5, c: "#2e6b5b", ct: "#fdf6e6" },
    { ...earlier, text: e.role2, tech: role2Tech, from: 1, c: "#c0391e", ct: "#fff6e8" },
  ];
  const c = isDe
    ? {
        title: "Drei Jahre, vom Support bis in die Fertigung",
        lead: "Von 2020 bis 2022 war ich Salesforce-Entwickler bei Tata Consultancy Services: zuerst im Support und in der Fehlerbehebung, danach an der Verbindung zwischen Salesforce und den Fertigungslinien von Avery Dennison.",
        cv: "Lebenslauf (PDF)",
        jump: "Zur Kurzfassung",
        roles: "Die zwei Positionen, ausgeschrieben",
        rolesLead: "Die neueste zuerst. Die Nummern gehören zu den Stempeln auf dem Paket.",
        used: "In dieser Position verwendet",
      }
    : {
        title: "Three years, from the support desk to the factory floor",
        lead: "From 2020 to 2022 I was a Salesforce developer at Tata Consultancy Services: first on support and fixing defects, then on the link between Salesforce and the manufacturing lines of Avery Dennison.",
        cv: "Résumé (PDF)",
        jump: "Read the short version",
        roles: "The two roles, written out",
        rolesLead: "Newest first. The numbers match the stamps on the parcel.",
        used: "Used in this role",
      };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <main id="main-content" style={{ flex: 1, width: "100%", paddingBottom: "4rem" }}>
        <PageHeader sectionNumber={e.headerNumber} category={e.headerCategory} title={e.headerTitle} description={e.headerDescription} />

        <section className="container ex-intro" aria-labelledby="ex-title">
          <div>
            <h2 id="ex-title" className="font-display">{c.title}</h2>
            <p>{c.lead}</p>
            <div className="btn-group btn-group-2 ex-links">
              <a href={profile.resumeUrl} className="btn-tactile-primary" target="_blank" rel="noopener noreferrer"><Download size={14} aria-hidden="true" /> <span>{c.cv}</span></a>
              <a href="#roles" className="btn-tactile-secondary"><span>{c.jump}</span></a>
            </div>
          </div>
          <PunchCard isDe={isDe} company={e.role1.company} roles={["Assistant System Engineer", "System Engineer"]} />
        </section>

        <ProductionLine first={earlier} second={later} isDe={isDe} />

        <section className="container ex-roles" id="roles" aria-labelledby="roles-title">
          <header>
            <h2 id="roles-title" className="font-display">{c.roles}</h2>
            <p>{c.rolesLead}</p>
          </header>
          <div className="ex-sheets">
            {sheets.map((s) => (
              <article key={s.title} className="ex-sheet" style={{ "--c": s.c, "--ct": s.ct } as CSSProperties}>
                <h3 className="font-display">{s.title}</h3>
                <div className="ex-when">
                  <b>{s.period}</b>
                  <span>{s.text.company}</span>
                  <span>{s.account}, {s.region}</span>
                </div>
                <p>{s.text.leadParagraph}</p>
                <ol>
                  {s.jobs.map((j, i) => (
                    <li key={j.title}>
                      <b aria-hidden="true">{s.from + i}</b>
                      <strong>{j.title}</strong>
                      <span>{j.desc}</span>
                    </li>
                  ))}
                </ol>
                <div className="ex-tech">
                  <p>{c.used}</p>
                  <div>{s.tech.map((x) => <TechTag key={x} label={x} />)}</div>
                </div>
              </article>
            ))}
          </div>
          <div className="btn-group btn-group-2 ex-links">
            <Link href={isDe ? "/de/projects" : "/projects"} className="btn-tactile-primary"><span>{isDe ? "Eigene Projekte ansehen" : "See my own projects"}</span> <ArrowRight size={14} aria-hidden="true" /></Link>
            <Link href={isDe ? "/de/skills" : "/skills"} className="btn-tactile-secondary"><span>{isDe ? "Kenntnisse ansehen" : "See my skills"}</span></Link>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
