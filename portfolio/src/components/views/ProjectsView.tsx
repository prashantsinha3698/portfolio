import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/layout/Footer";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import TechTag from "@/components/ui/TechTag";
import FolderTab from "@/components/ui/FolderTab";
import { ArrowRight, ArrowUpRight, Download, ExternalLink, FileText } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import { getTranslation, Locale } from "@/locales";
import ProjectShot from "@/components/ui/ProjectShot";
import { SCOREDECK_DOWNLOAD, scoredeckShot } from "@/lib/scoredeck";
import { QUANTFOLIO_DEMO, quantfolioShot } from "@/lib/quantfolio";
import Console, { type Game } from "@/components/play/Console";

interface ProjectsViewProps {
  locale: Locale;
}

export default function ProjectsView({ locale }: ProjectsViewProps) {
  const t = getTranslation(locale);
  const p = t.projectsPage;
  const isDe = locale === "de";

  const onyxflowUrl = isDe ? "/de/projects/onyxflow" : "/projects/onyxflow";
  const quantfolioUrl = isDe ? "/de/projects/quantfolio" : "/projects/quantfolio";
  const scoredeckUrl = isDe ? "/de/projects/scoredeck" : "/projects/scoredeck";

  const games: Game[] = [
    { name: "ScoreDeck", status: p.card3Status, line: p.card3Tagline, href: scoredeckUrl, second: { label: isDe ? "Für Mac laden" : "Download for Mac", href: SCOREDECK_DOWNLOAD, icon: "download" } },
    { name: "OnyxFlow", status: p.card1Status, line: p.card1Tagline, href: onyxflowUrl, second: { label: isDe ? "Stand der Dinge" : "Where it stands", href: `${onyxflowUrl}#status` } },
    { name: "Quantfolio", status: p.card2Status, line: p.card2Tagline, href: quantfolioUrl, second: { label: isDe ? "Live-Demo" : "Live demo", href: QUANTFOLIO_DEMO, icon: "open" } },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <main id="main-content" style={{ flex: 1, width: "100%", paddingBottom: "6rem" }}>
        <PageHeader
          sectionNumber={p.headerNumber}
          category={p.headerCategory}
          title={p.headerTitle}
          description={p.headerDescription}
        />

        <Console games={games} isDe={isDe} />

        <div className="container" id="written">

        {/* Project Rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: "3.5rem", marginBottom: "4rem" }}>
          
          {/* ROW 01: SCOREDECK */}
          <div className="scroll-reveal" style={{ position: "relative" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <FolderTab
                active={true}
                number="01"
                title="SCOREDECK.APP"
              />
            </div>

            <div
              style={{
                border: "1px solid var(--border-primary)",
                background: "var(--bg-surface)",
                boxShadow: "var(--shadow-tactile)",
                padding: "2rem 2.25rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <Image src="/projects/scoredeck/icon.png" alt="" width={64} height={64} style={{ flex: "none", filter: "drop-shadow(3px 3px 0 var(--border-primary))" }} />
                  <div>
                    <div className="font-mono" style={{ fontSize: "0.74rem", color: "var(--accent-primary)", fontWeight: 700, marginBottom: "0.25rem" }}>
                      01 // {isDe ? "EIGENES PROJEKT" : "PERSONAL PROJECT"}
                    </div>
                    <h3 className="font-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.4rem)", fontWeight: 400, color: "var(--ink-primary)", letterSpacing: "0.02em" }}>
                      ScoreDeck
                    </h3>
                    <div className="font-mono" style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", fontWeight: 500, marginTop: "0.2rem" }}>
                      {p.card3Tagline}
                    </div>
                  </div>
                </div>

                <StatusBadge status={p.card3Status} />
              </div>

              <div className="project-shot-grid">
                <div className="project-shot-text">
                  <p style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.95rem", color: "var(--ink-secondary)", lineHeight: 1.68, maxWidth: "800px", marginBottom: "1rem" }}>
                    {p.card3Desc}
                  </p>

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
                      ? "Entwicklung: Konzipiert und iterativ entwickelt mit Unterstützung von KI-Programmierwerkzeugen."
                      : "Development: Designed and iterated with AI coding assistance."}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.75rem" }}>
                    <TechTag label="Swift 6.2" />
                    <TechTag label="SwiftUI" />
                    <TechTag label="WidgetKit" />
                    <TechTag label="WebSockets" />
                    <TechTag label="Swift Testing" />
                    <TechTag label="macOS Keychain" />
                  </div>

                  <div className="btn-group project-btn-group btn-group-3" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1.25rem" }}>
                    <Link href={scoredeckUrl} className="btn-tactile-primary">
                      <FileText size={14} />
                      <span>DETAILS</span>
                      <ArrowRight size={14} />
                    </Link>

                    <a
                      href={SCOREDECK_DOWNLOAD}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-tactile-secondary"
                    >
                      <Download size={14} />
                      <span>{p.card3CtaDownload}</span>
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
                    href="https://prashantsinha.dev/apps/score-deck"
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
                    href={scoredeckUrl}
                    linkLabel={isDe ? "ScoreDeck: Projekt ansehen" : "ScoreDeck: view project"}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ROW 02: ONYXFLOW */}
          <div className="scroll-reveal" style={{ position: "relative" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <FolderTab
                active={true}
                number="02"
                title="ONYXFLOW.SYS"
              />
            </div>

            <div
              style={{
                border: "1px solid var(--border-primary)",
                background: "var(--bg-surface)",
                boxShadow: "var(--shadow-tactile)",
                padding: "2rem 2.25rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
                <div>
                  <div className="font-mono" style={{ fontSize: "0.74rem", color: "var(--accent-primary)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    02 // {isDe ? "EIGENES PROJEKT" : "PERSONAL PROJECT"}
                  </div>
                  <h3 className="font-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.4rem)", fontWeight: 400, color: "var(--ink-primary)", letterSpacing: "0.02em" }}>
                    OnyxFlow
                  </h3>
                  <div className="font-mono" style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", fontWeight: 500, marginTop: "0.2rem" }}>
                    {p.card1Tagline}
                  </div>
                </div>

                <StatusBadge status={isDe ? "In Entwicklung" : "In development"} />
              </div>

              <p style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.95rem", color: "var(--ink-secondary)", lineHeight: 1.68, maxWidth: "800px", marginBottom: "1rem" }}>
                {p.card1Desc}
              </p>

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
                  ? "Entwicklung: Konzipiert und iterativ entwickelt unter Zuhilfenahme von KI-Programmierwerkzeugen (Codex, Claude Code)."
                  : "Development: Designed and iterated with AI coding assistance using Codex and Claude Code."}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.75rem" }}>
                <TechTag label="Python 3.11" />
                <TechTag label="SQLite WAL" />
                <TechTag label="TA-Lib" />
                <TechTag label="Flask SSE" />
                <TechTag label="WebSockets" />
                <TechTag label="REST APIs" />
              </div>

              <div className="btn-group project-btn-group btn-group-2" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1.25rem" }}>
                <Link href={onyxflowUrl} className="btn-tactile-primary">
                  <FileText size={14} />
                  <span>{isDe ? "DETAILS" : "DETAILS"}</span>
                  <ArrowRight size={14} />
                </Link>

                <Link href={`${onyxflowUrl}#status`} className="btn-tactile-secondary">
                  <span>{isDe ? "STAND DER DINGE" : "WHERE IT STANDS"}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* ROW 03: QUANTFOLIO */}
          <div className="scroll-reveal" style={{ position: "relative" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <FolderTab
                active={true}
                number="03"
                title="QUANTFOLIO.APP"
              />
            </div>

            <div
              style={{
                border: "1px solid var(--border-primary)",
                background: "var(--bg-surface)",
                boxShadow: "var(--shadow-tactile)",
                padding: "2rem 2.25rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
                <div>
                  <div className="font-mono" style={{ fontSize: "0.74rem", color: "var(--accent-primary)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    03 // {isDe ? "EIGENES PROJEKT" : "PERSONAL PROJECT"}
                  </div>
                  <h3 className="font-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.4rem)", fontWeight: 400, color: "var(--ink-primary)", letterSpacing: "0.02em" }}>
                    Quantfolio
                  </h3>
                  <div className="font-mono" style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", fontWeight: 500, marginTop: "0.2rem" }}>
                    {p.card2Tagline}
                  </div>
                </div>

                <StatusBadge status={isDe ? "Eigenes Projekt" : "Personal Project"} />
              </div>

              <div className="project-shot-grid">
                <div className="project-shot-text">
                  <p style={{ fontFamily: "var(--font-ibm-plex-sans), sans-serif", fontSize: "0.95rem", color: "var(--ink-secondary)", lineHeight: 1.68, maxWidth: "800px", marginBottom: "1rem" }}>
                    {p.card2Desc}
                  </p>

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
                      ? "Entwicklung: Konzipiert und iterativ entwickelt unter Zuhilfenahme von KI-Programmierwerkzeugen (Codex, Claude Code)."
                      : "Development: Designed and iterated with AI coding assistance using Claude Code."}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.75rem" }}>
                    <TechTag label="Python" />
                    <TechTag label="FastAPI" />
                    <TechTag label="SciPy" />
                    <TechTag label="React" />
                    <TechTag label="TypeScript" />
                    <TechTag label="NumPy" />
                    <TechTag label="Apache Parquet" />
                  </div>

                  <div className="btn-group project-btn-group btn-group-3" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1.25rem" }}>
                    <Link href={quantfolioUrl} className="btn-tactile-primary">
                      <FileText size={14} />
                      <span>{isDe ? "DETAILS" : "DETAILS"}</span>
                      <ArrowRight size={14} />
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
                    href={quantfolioUrl}
                    linkLabel={isDe ? "Quantfolio: Projekt ansehen" : "Quantfolio: view project"}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Project Comparison Overview */}
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-primary)",
            boxShadow: "var(--shadow-tactile)",
            padding: "2rem",
            marginBottom: 0,
          }}
        >
          <div
            className="font-mono"
            style={{
              fontSize: "0.74rem",
              color: "var(--accent-primary)",
              fontWeight: 700,
              letterSpacing: "0.06em",
              marginBottom: "0.5rem",
            }}
          >
            {p.compareTag}
          </div>

          <h2
            className="font-display"
            style={{
              fontSize: "clamp(1.5rem, 2.5vw, 1.95rem)",
              fontWeight: 400,
              color: "var(--ink-primary)",
              letterSpacing: "0.02em",
              marginBottom: "1rem",
            }}
          >
            {p.compareHeading}
          </h2>

          <p
            style={{
              fontFamily: "var(--font-ibm-plex-sans), sans-serif",
              fontSize: "0.95rem",
              color: "var(--ink-secondary)",
              lineHeight: 1.68,
              maxWidth: "840px",
              marginBottom: "1.75rem",
            }}
          >
            {p.compareParagraph}
          </p>

          <div
            className="font-mono projects-compare-grid"
            style={{
              border: "1px solid var(--border-subtle)",
              background: "var(--bg-surface-subtle)",
            }}
          >
            <div className="projects-compare-col-1">
              <div style={{ fontSize: "0.74rem", color: "var(--accent-primary)", fontWeight: 700, letterSpacing: "0.05em" }}>
                {p.compareScoredeckTitle}
              </div>
              <div className="font-display" style={{ fontSize: "1.2rem", fontWeight: 400, letterSpacing: "0.03em", color: "var(--ink-primary)", margin: "0.35rem 0" }}>
                {p.compareScoredeckSubtitle}
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.82rem", color: "var(--ink-secondary)", marginTop: "0.5rem" }}>
                {p.compareScoredeckBullets.map((bullet, idx) => (
                  <li key={idx}>• {bullet}</li>
                ))}
              </ul>
            </div>

            <div className="projects-compare-col-2">
              <div style={{ fontSize: "0.74rem", color: "var(--accent-primary)", fontWeight: 700, letterSpacing: "0.05em" }}>
                {p.compareOnyxflowTitle}
              </div>
              <div className="font-display" style={{ fontSize: "1.2rem", fontWeight: 400, letterSpacing: "0.03em", color: "var(--ink-primary)", margin: "0.35rem 0" }}>
                {p.compareOnyxflowSubtitle}
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.82rem", color: "var(--ink-secondary)", marginTop: "0.5rem" }}>
                {p.compareOnyxflowBullets.map((bullet, idx) => (
                  <li key={idx}>• {bullet}</li>
                ))}
              </ul>
            </div>

            <div className="projects-compare-col-3">
              <div style={{ fontSize: "0.74rem", color: "var(--accent-primary)", fontWeight: 700, letterSpacing: "0.05em" }}>
                {p.compareQuantfolioTitle}
              </div>
              <div className="font-display" style={{ fontSize: "1.2rem", fontWeight: 400, letterSpacing: "0.03em", color: "var(--ink-primary)", margin: "0.35rem 0" }}>
                {p.compareQuantfolioSubtitle}
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.82rem", color: "var(--ink-secondary)", marginTop: "0.5rem" }}>
                {p.compareQuantfolioBullets.map((bullet, idx) => (
                  <li key={idx}>• {bullet}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        </div>
      </main>

      <Footer locale={locale} />

      <style suppressHydrationWarning>{`
        .projects-compare-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .projects-compare-col-1,
        .projects-compare-col-2 {
          padding: 1.25rem 1.5rem;
          border-right: 1px solid var(--border-subtle);
        }
        .projects-compare-col-3 {
          padding: 1.25rem 1.5rem;
        }
        @media (max-width: 900px) {
          .projects-compare-grid {
            grid-template-columns: 1fr !important;
          }
          .projects-compare-col-1,
          .projects-compare-col-2 {
            border-right: none !important;
            border-bottom: 1px solid var(--border-subtle) !important;
          }
        }
      `}</style>
    </div>
  );
}
