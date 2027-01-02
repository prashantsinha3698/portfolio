"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import StatusBadge from "@/components/ui/StatusBadge";
import TechTag from "@/components/ui/TechTag";
import FolderStack from "@/components/home/FolderStack";
import Head from "@/components/home/Head";
import { ArrowRight, ArrowUpRight, Download, ExternalLink, FileText } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import { getLocaleFromPathname, getTranslation, Locale } from "@/locales";
import ProjectShot from "@/components/ui/ProjectShot";
import { SCOREDECK_DOWNLOAD, scoredeckShot } from "@/lib/scoredeck";
import { quantfolioShot } from "@/lib/quantfolio";

interface CardContentProps {
  locale: Locale;
}

function OnyxFlowCardContent({ locale }: CardContentProps) {
  const t = getTranslation(locale);
  const hp = t.homeProjects;
  const isDe = locale === "de";

  return (
    <>
      {/* Header Strip */}
      <div
        style={{
          padding: "1.25rem 2rem",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          background: "var(--bg-surface-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <span
            className="font-mono"
            style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "var(--accent-primary)",
              letterSpacing: "0.06em",
            }}
          >
            PROJECT 02
          </span>
          <StatusBadge status={isDe ? "In Entwicklung" : "In development"} />
        </div>

        <span className="font-mono" style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
          {hp.onyxflow.categoryTag}
        </span>
      </div>

      {/* Content Grid */}
      <div
        style={{
          padding: "2.25rem 2rem",
          display: "grid",
          gridTemplateColumns: "1.25fr 0.75fr",
          gap: "3rem",
          alignItems: "start",
        }}
        className="project-home-grid"
      >
        {/* Left Column */}
        <div>
          <h3
            className="font-display"
            style={{
              fontSize: "clamp(2.6rem, 5vw, 4.4rem)",
              fontWeight: 700,
              color: "var(--ink-primary)",
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              marginBottom: "0.5rem",
            }}
          >
            OnyxFlow
          </h3>

          <div
            className="font-mono"
            style={{
              fontSize: "0.88rem",
              color: "var(--accent-primary)",
              fontWeight: 600,
              marginBottom: "1rem",
            }}
          >
            {hp.onyxflow.tagline}
          </div>

          <p
            style={{
              fontFamily: "var(--font-ibm-plex-sans), sans-serif",
              fontSize: "0.95rem",
              color: "var(--ink-secondary)",
              lineHeight: 1.68,
              marginBottom: "1.25rem",
            }}
          >
            {hp.onyxflow.description}
          </p>

          {/* AI Assistance disclosure */}
          <div
            className="font-mono"
            style={{
              fontSize: "0.75rem",
              color: "var(--ink-muted)",
              marginBottom: "1.25rem",
              padding: "0.5rem 0.75rem",
              background: "var(--bg-surface-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {isDe
              ? "Entwicklung: Konzipiert und iteriert mit KI-Programmierunterstützung (Codex, Claude Code)."
              : "Development: Designed and iterated with AI coding assistance using Codex and Claude Code."}
          </div>

          {/* Tech Tags */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.75rem" }}>
            <TechTag label="Python 3.11" />
            <TechTag label="SQLite WAL" />
            <TechTag label="TA-Lib" />
            <TechTag label="Flask SSE" />
            <TechTag label="WebSocket" />
            <TechTag label="REST APIs" />
          </div>

          {/* Action Buttons */}
          <div className="btn-group project-btn-group btn-group-2" style={{ marginTop: "1rem" }}>
            <Link href={isDe ? "/de/projects/onyxflow" : "/projects/onyxflow"} className="btn-tactile-primary">
              <FileText size={14} />
              <span>{isDe ? "PROJEKT ANSEHEN" : "VIEW PROJECT"}</span>
            </Link>

            <Link href={isDe ? "/de/projects/onyxflow#status" : "/projects/onyxflow#status"} className="btn-tactile-secondary">
              <span>{isDe ? "STAND DER DINGE" : "WHERE IT STANDS"}</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Architectural Highlights */}
        <div
          style={{
            background: "var(--bg-surface-subtle)",
            border: "1px solid var(--border-subtle)",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem",
          }}
        >
          <div
            className="font-mono"
            style={{
              fontSize: "0.72rem",
              color: "var(--ink-muted)",
              letterSpacing: "0.06em",
              fontWeight: 600,
            }}
          >
            {isDe ? "SYSTEM-HIGHLIGHTS" : "SYSTEM HIGHLIGHTS"}
          </div>

          <div>
            <div className="font-display" style={{ fontSize: "1.7rem", fontWeight: 700, color: "var(--ink-primary)", lineHeight: 1 }}>
              &lt; 20 ms
            </div>
            <div className="font-mono" style={{ fontSize: "0.72rem", color: "var(--accent-primary)", fontWeight: 600, marginTop: "3px" }}>
              {isDe ? "ZIEL-SIGNALLATENZ" : "SIGNAL LATENCY TARGET"}
            </div>
            <div style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "3px", lineHeight: 1.4 }}>
              {isDe
                ? "Vektorisierter Berechnungscache vermeidet die Neuberechnung statischer historischer Balken."
                : "Vectorized calculation cache to avoid re-evaluating static historical bars."}
            </div>
          </div>

          <div style={{ height: "1px", background: "var(--border-subtle)" }} />

          <div>
            <div className="font-display" style={{ fontSize: "1.7rem", fontWeight: 700, color: "var(--ink-primary)", lineHeight: 1 }}>
              30 MIN
            </div>
            <div className="font-mono" style={{ fontSize: "0.72rem", color: "var(--accent-primary)", fontWeight: 600, marginTop: "3px" }}>
              {isDe ? "KERZENABSCHLUSS-BEWERTUNG" : "CLOSED-CANDLE EVALUATION"}
            </div>
            <div style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "3px", lineHeight: 1.4 }}>
              {isDe
                ? "Bewertet Einstiegssignale strikt bei Kerzenabschluss zur Vermeidung von Repainting."
                : "Evaluates entry signals strictly on candle closure to prevent repainting."}
            </div>
          </div>

          <div style={{ height: "1px", background: "var(--border-subtle)" }} />

          <div>
            <div className="font-display" style={{ fontSize: "1.7rem", fontWeight: 700, color: "var(--ink-primary)", lineHeight: 1 }}>
              5 TIERS
            </div>
            <div className="font-mono" style={{ fontSize: "0.72rem", color: "var(--accent-primary)", fontWeight: 600, marginTop: "3px" }}>
              {isDe ? "ENTKOPPELTE ARCHITEKTUR" : "DECOUPLED ARCHITECTURE"}
            </div>
            <div style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "3px", lineHeight: 1.4 }}>
              {isDe
                ? "Trennt Datenaufnahme, Caching, Strategieregeln, Risiko und Börsenausführung."
                : "Separates data ingestion, caching, strategy rules, risk, and execution."}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Highlights({ items }: { items: { value: string; label: string; detail: string }[] }) {
  return (
    <div className="project-shot-stats">
      {items.map((item) => (
        <div key={item.label}>
          <div className="font-display" style={{ fontSize: "1.7rem", fontWeight: 700, color: "var(--ink-primary)", lineHeight: 1 }}>
            {item.value}
          </div>
          <div className="font-mono" style={{ fontSize: "0.72rem", color: "var(--accent-primary)", fontWeight: 600, marginTop: "3px" }}>
            {item.label}
          </div>
          <div style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "3px", lineHeight: 1.4 }}>
            {item.detail}
          </div>
        </div>
      ))}
    </div>
  );
}

function QuantfolioCardContent({ locale, active }: CardContentProps & { active: boolean }) {
  const t = getTranslation(locale);
  const hp = t.homeProjects;
  const isDe = locale === "de";
  const caseStudyUrl = isDe ? "/de/projects/quantfolio" : "/projects/quantfolio";
  const highlights = [
    {
      value: "42 / 42",
      label: isDe ? "AUTOMATISIERTE TESTS" : "AUTOMATED TESTS",
      detail: isDe
        ? "Sie prüfen die Formeln, die Gewichtsgrenzen und den Umgang mit fehlerhaften Anfragen."
        : "They cover the formulas, the weight limits and what happens when a request is wrong.",
    },
    {
      value: "SLSQP",
      label: isDe ? "NUMERISCHER SOLVER" : "OPTIMIZATION SOLVER",
      detail: isDe
        ? "Nutzt SciPy Sequential Least Squares zur Maximierung der Sharpe-Ratio unter Allokationsgrenzen."
        : "Uses SciPy sequential least squares to maximize Sharpe ratio under allocation bounds.",
    },
    {
      value: "4 TIERS",
      label: isDe ? "ENTKOPPELTER STACK" : "DECOUPLED STACK",
      detail: isDe
        ? "Datenaufnahme, mathematische Berechnungen, FastAPI-Backend und React-Frontend."
        : "Data ingestion, mathematical calculations, FastAPI backend, and React UI.",
    },
  ];

  return (
    <>
      {/* Header Strip */}
      <div
        style={{
          padding: "1.25rem 2rem",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          background: "var(--bg-surface-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <span
            className="font-mono"
            style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "var(--accent-primary)",
              letterSpacing: "0.06em",
            }}
          >
            PROJECT 03
          </span>
          <StatusBadge status={isDe ? "Eigenes Projekt" : "Personal Project"} />
        </div>

        <span className="font-mono" style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
          {hp.quantfolio.categoryTag}
        </span>
      </div>

      {/* Content Grid */}
      <div className="project-shot-grid" style={{ padding: "2.25rem 2rem" }}>
        <div className="project-shot-text">
          <h3
            className="font-display"
            style={{
              fontSize: "clamp(2.6rem, 5vw, 4.4rem)",
              fontWeight: 700,
              color: "var(--ink-primary)",
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              marginBottom: "0.5rem",
            }}
          >
            Quantfolio
          </h3>

          <div
            className="font-mono"
            style={{
              fontSize: "0.88rem",
              color: "var(--accent-primary)",
              fontWeight: 600,
              marginBottom: "1rem",
            }}
          >
            {hp.quantfolio.tagline}
          </div>

          <p
            style={{
              fontFamily: "var(--font-ibm-plex-sans), sans-serif",
              fontSize: "0.95rem",
              color: "var(--ink-secondary)",
              lineHeight: 1.68,
              marginBottom: "1.25rem",
            }}
          >
            {hp.quantfolio.description}
          </p>

          {/* AI Assistance disclosure */}
          <div
            className="font-mono"
            style={{
              fontSize: "0.75rem",
              color: "var(--ink-muted)",
              marginBottom: "1.25rem",
              padding: "0.5rem 0.75rem",
              background: "var(--bg-surface-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {isDe
              ? "Entwicklung: Konzipiert und iteriert mit KI-Programmierunterstützung (Codex, Claude Code)."
              : "Development: Designed and iterated with AI coding assistance using Codex and Claude Code."}
          </div>

          {/* Tech Tags */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.75rem" }}>
            <TechTag label="Python" />
            <TechTag label="SciPy" />
            <TechTag label="FastAPI" />
            <TechTag label="React" />
            <TechTag label="TypeScript" />
            <TechTag label="NumPy" />
          </div>

          {/* Action Buttons */}
          <div className="btn-group project-btn-group btn-group-3" style={{ marginTop: "1rem" }}>
            <Link href={caseStudyUrl} className="btn-tactile-primary">
              <FileText size={14} />
              <span>{isDe ? "PROJEKT ANSEHEN" : "VIEW PROJECT"}</span>
            </Link>

            <a
              href="https://quantfolio-prashant-project.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile-secondary"
            >
              <ExternalLink size={14} />
              <span>LIVE DEMO</span>
            </a>

            <a
              href="https://github.com/prashantsinha3698/quantfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile-secondary"
            >
              <GitHubIcon size={14} />
              <span>GITHUB REPO</span>
            </a>
          </div>
        </div>

        <div className="project-shot-area">
          <ProjectShot
            {...quantfolioShot(isDe)}
            href={caseStudyUrl}
            linkLabel={isDe ? "Quantfolio: Projekt ansehen" : "Quantfolio: view project"}
            active={active}
          />
        </div>

        <Highlights items={highlights} />
      </div>
    </>
  );
}

function ScoreDeckCardContent({ locale, active }: CardContentProps & { active: boolean }) {
  const t = getTranslation(locale);
  const hp = t.homeProjects;
  const isDe = locale === "de";
  const caseStudyUrl = isDe ? "/de/projects/scoredeck" : "/projects/scoredeck";
  const highlights = [
    {
      value: "254 / 254",
      label: isDe ? "AUTOMATISIERTE TESTS" : "AUTOMATED TESTS",
      detail: isDe
        ? "Swift Testing mit aufgezeichneten Dienstantworten, ganz ohne Netzwerk."
        : "Swift Testing against recorded service answers, with no network.",
    },
    {
      value: "44",
      label: isDe ? "NOTCH-MOMENTE" : "NOTCH MOMENTS",
      detail: isDe
        ? "Eine eigene Animation für jedes Ereignis, vom Wicket bis zum Rennstart."
        : "Its own animation for each event, from a wicket to a race start.",
    },
    {
      value: "8",
      label: isDe ? "KOSTENLOSE DATENDIENSTE" : "FREE DATA SERVICES",
      detail: isDe
        ? "Direkt vom Mac abgefragt. Kein Server, kein Konto, kein Tracking."
        : "Called straight from the Mac. No server, no account, no tracking.",
    },
  ];

  return (
    <>
      {/* Header Strip */}
      <div
        style={{
          padding: "1.25rem 2rem",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          background: "var(--bg-surface-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <span
            className="font-mono"
            style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "var(--accent-primary)",
              letterSpacing: "0.06em",
            }}
          >
            PROJECT 01
          </span>
          <StatusBadge status={isDe ? "Eigenes Projekt" : "Personal Project"} />
        </div>

        <span className="font-mono" style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
          {hp.scoredeck.categoryTag}
        </span>
      </div>

      {/* Content Grid */}
      <div className="project-shot-grid" style={{ padding: "2.25rem 2rem" }}>
        <div className="project-shot-text">
          <h3
            className="font-display"
            style={{
              fontSize: "clamp(2.6rem, 5vw, 4.4rem)",
              fontWeight: 700,
              color: "var(--ink-primary)",
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              marginBottom: "0.5rem",
            }}
          >
            ScoreDeck
          </h3>

          <div
            className="font-mono"
            style={{
              fontSize: "0.88rem",
              color: "var(--accent-primary)",
              fontWeight: 600,
              marginBottom: "1rem",
            }}
          >
            {hp.scoredeck.tagline}
          </div>

          <p
            style={{
              fontFamily: "var(--font-ibm-plex-sans), sans-serif",
              fontSize: "0.95rem",
              color: "var(--ink-secondary)",
              lineHeight: 1.68,
              marginBottom: "1.25rem",
            }}
          >
            {hp.scoredeck.description}
          </p>

          {/* AI Assistance disclosure */}
          <div
            className="font-mono"
            style={{
              fontSize: "0.75rem",
              color: "var(--ink-muted)",
              marginBottom: "1.25rem",
              padding: "0.5rem 0.75rem",
              background: "var(--bg-surface-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {isDe
              ? "Entwicklung: Konzipiert und iteriert mit KI-Programmierunterstützung."
              : "Development: Designed and iterated with AI coding assistance."}
          </div>

          {/* Tech Tags */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.75rem" }}>
            <TechTag label="Swift 6.2" />
            <TechTag label="SwiftUI" />
            <TechTag label="WidgetKit" />
            <TechTag label="WebSockets" />
            <TechTag label="Swift Testing" />
          </div>

          {/* Action Buttons */}
          <div className="btn-group project-btn-group btn-group-3" style={{ marginTop: "1rem" }}>
            <Link href={caseStudyUrl} className="btn-tactile-primary">
              <FileText size={14} />
              <span>{isDe ? "PROJEKT ANSEHEN" : "VIEW PROJECT"}</span>
            </Link>

            <a
              href={SCOREDECK_DOWNLOAD}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile-secondary"
            >
              <Download size={14} />
              <span>{hp.scoredeck.ctaLive}</span>
            </a>

            <a
              href="https://github.com/prashantsinha3698/score-deck"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile-secondary"
            >
              <GitHubIcon size={14} />
              <span>GITHUB REPO</span>
            </a>
          </div>
          <a
            href="https://www.prashantsinha.dev/apps/score-deck"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", marginTop: "1rem", fontSize: "0.78rem", fontWeight: 600, color: "var(--accent-primary)", textDecoration: "underline", textUnderlineOffset: "3px" }}
          >
            {isDe ? "App-Seite mit spielbarer Notch" : "App page with a playable notch"}: prashantsinha.dev/apps/score-deck <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>

        <div className="project-shot-area">
          <ProjectShot
            {...scoredeckShot(isDe)}
            href={caseStudyUrl}
            linkLabel={isDe ? "ScoreDeck: Projekt ansehen" : "ScoreDeck: view project"}
            active={active}
          />
        </div>

        <Highlights items={highlights} />
      </div>
    </>
  );
}

interface HomeProjectsProps {
  locale?: Locale;
}

export default function HomeProjects({ locale }: HomeProjectsProps) {
  const pathname = usePathname();
  const activeLocale = locale || getLocaleFromPathname(pathname);
  const hp = getTranslation(activeLocale).homeProjects;
  const isDe = activeLocale === "de";

  return (
    <section id="projects" aria-label={isDe ? "Projekte" : "Projects"} className="hm tone tone-yellow">
      <div className="container">
        <Head number="02" label={isDe ? "PROJEKTE" : "PROJECTS"} title={hp.title} text={hp.subtitle} />
        <FolderStack titles={["SCOREDECK.APP", "ONYXFLOW.SYS", "QUANTFOLIO.APP"]}>
          <ScoreDeckCardContent locale={activeLocale} active />
          <OnyxFlowCardContent locale={activeLocale} />
          <QuantfolioCardContent locale={activeLocale} active />
        </FolderStack>
        <p className="hm-more">
          <Link href={isDe ? "/de/projects" : "/projects"} className="btn-tactile-secondary">
            <span>{isDe ? "ALLE 3 PROJEKTE ANSEHEN" : "VIEW ALL PROJECTS"}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}
