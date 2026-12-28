"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import TechTag from "@/components/ui/TechTag";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { getLocaleFromPathname, getLocalizedPath, Locale } from "@/locales";
import { smoothScrollToElement } from "@/lib/scroll";
import ShowHero from "@/components/showcase/ShowHero";
import "@/components/showcase/showcase.css";

export interface ProjectChapter {
  id: string;
  label: string;
}

export interface ProjectMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ProjectDocumentationLayoutProps {
  locale?: Locale;
  title: string;
  tagline: string;
  description: string;
  status: string;
  developmentNote: string;
  technologies: string[];
  actions?: React.ReactNode;
  /** The product's colour, behind its picture and its 3D stage. */
  stage: string;
  /** Another colour behind the main picture, for a product whose screens already have the stage colour. */
  frame?: string;
  /** The project's picture, or something to try, under the name. */
  cover: React.ReactNode;
  /** The product page: everything between the picture and the written case study. */
  showcase: React.ReactNode;
  metrics?: ProjectMetric[];
  chapters: ProjectChapter[];
  prevProject?: { label: string; href: string };
  nextProject?: { label: string; href: string };
  children: React.ReactNode;
}

export default function ProjectDocumentationLayout({
  locale,
  title,
  tagline,
  description,
  status,
  developmentNote,
  technologies,
  actions,
  stage,
  frame = stage,
  cover,
  showcase,
  metrics,
  chapters,
  prevProject,
  nextProject,
  children,
}: ProjectDocumentationLayoutProps) {
  const [activeChapter, setActiveChapter] = useState<string>(chapters[0]?.id || "");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const pathname = usePathname();
  const activeLocale = locale || getLocaleFromPathname(pathname);
  const isDe = activeLocale === "de";
  const projectsUrl = isDe ? "/de/projects" : "/projects";

  // IntersectionObserver to sync active chapter with natural scroll position
  useEffect(() => {
    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      const visibleEntries = entries.filter((entry) => entry.isIntersecting);
      if (visibleEntries.length > 0) {
        visibleEntries.sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        setActiveChapter(visibleEntries[0].target.id);
      }
    };

    const observer = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: "-20% 0px -65% 0px",
      threshold: 0,
    });

    chapters.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters]);

  const scrollToChapter = (id: string) => {
    setActiveChapter(id);
    setMobileMenuOpen(false);
    smoothScrollToElement(id, { duration: 600, offset: -85 });
  };

  const currentChapterObj = chapters.find((c) => c.id === activeChapter) ?? chapters[0] ?? { id: "", label: "" };

  return (
    <div style={{ minHeight: "100vh", width: "100%", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <Navigation locale={activeLocale} />

      <main id="main-content" className="show" style={{ "--stage": stage, "--frame": frame } as React.CSSProperties}>
        <ShowHero
          name={title}
          tagline={tagline}
          status={status}
          crumb={{ href: projectsUrl, label: isDe ? "Projekte" : "Projects" }}
          actions={actions}
          skip={{
            label: isDe ? "Direkt zur Fallstudie" : "Skip to the case study",
            onClick: () => smoothScrollToElement("case-study", { duration: 700, offset: -59 }),
          }}
        >
          {cover}
        </ShowHero>

        {showcase}

        {/* The written case study starts here */}
        <section id="case-study" className="spec">
          <h2>{isDe ? "Unter der Haube" : "Under the hood"}</h2>
          <div className="spec-grid">
            <div>
              <p>{description}</p>
              <div className="spec-tech">
                {technologies.map((tech) => (
                  <TechTag key={tech} label={tech} />
                ))}
              </div>
              <p className="spec-note">{developmentNote}</p>
            </div>
            {metrics && metrics.length > 0 && (
              <dl>
                {metrics.map((item) => (
                  <div key={item.label}>
                    <dt>{item.value}</dt>
                    <dd>
                      <strong>{item.label}</strong>
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {/* Mobile Sticky Chapter Selector Header (<768px) */}
        <div className="doc-mobile-chapter-bar">
          <div style={{ paddingInline: "clamp(1.25rem, 4vw, 4.5rem)", width: "100%" }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.9rem 1.25rem",
                background: "var(--bg-surface)",
                border: "1px solid var(--border-primary)",
                boxShadow: "var(--shadow-tactile-sm)",
                fontFamily: "var(--font-mono)",
                fontSize: "0.84rem",
                fontWeight: 700,
                color: "var(--ink-primary)",
                cursor: "pointer",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span style={{ color: "var(--accent-primary)" }}>{isDe ? "ABSCHNITT:" : "SECTION:"}</span>
                <span>{currentChapterObj.label}</span>
              </span>
              {mobileMenuOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {/* Mobile Dropdown List */}
            {mobileMenuOpen && (
              <div
                style={{
                  marginTop: "0.35rem",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-primary)",
                  boxShadow: "var(--shadow-tactile)",
                  display: "flex",
                  flexDirection: "column",
                  padding: "0.5rem 0",
                  maxHeight: "60vh",
                  overflowY: "auto",
                }}
              >
                {chapters.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => scrollToChapter(ch.id)}
                    style={{
                      textAlign: "left",
                      padding: "0.75rem 1.25rem",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.84rem",
                      fontWeight: activeChapter === ch.id ? 700 : 500,
                      background: activeChapter === ch.id ? "var(--bg-surface-subtle)" : "transparent",
                      color: activeChapter === ch.id ? "var(--accent-primary)" : "var(--ink-secondary)",
                      borderLeft: activeChapter === ch.id ? "3px solid var(--accent-primary)" : "3px solid transparent",
                      cursor: "pointer",
                    }}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Documentation Shell: 2-Column Full Width Desktop Grid */}
        <div style={{ width: "100%", paddingInline: "clamp(1.25rem, 4vw, 4.5rem)", marginTop: "3rem" }}>
          <div className="doc-layout-grid">
            {/* Left Column: Persistent Static Sticky Chapter Rail */}
            <aside className="doc-sidebar">
              <div
                className="font-mono doc-sidebar-inner"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-primary)",
                  boxShadow: "var(--shadow-tactile-sm)",
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                }}
              >
                <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)", letterSpacing: "0.08em", marginBottom: "0.6rem", fontWeight: 700 }}>
                  {isDe ? "KAPITELÜBERSICHT" : "DOCUMENT CHAPTERS"}
                </div>
                {chapters.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => scrollToChapter(s.id)}
                    style={{
                      textAlign: "left",
                      padding: "0.6rem 0.75rem",
                      fontSize: "0.8rem",
                      fontWeight: activeChapter === s.id ? 700 : 500,
                      background: activeChapter === s.id ? "var(--bg-surface-subtle)" : "transparent",
                      color: activeChapter === s.id ? "var(--accent-primary)" : "var(--ink-secondary)",
                      borderLeft: activeChapter === s.id ? "3px solid var(--accent-primary)" : "3px solid transparent",
                      cursor: "pointer",
                      transition: "all var(--motion-fast)",
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </aside>

            {/* Right Column: Article Long-Form Content */}
            <article className="doc-article">
              {children}

              {/* Bottom Traversal Project Navigation */}
              <div
                style={{
                  borderTop: "1px solid var(--border-primary)",
                  marginTop: "5rem",
                  paddingTop: "2.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1.5rem",
                }}
              >
                {prevProject ? (
                  <Link
                    href={getLocalizedPath(prevProject.href, activeLocale)}
                    className="btn-tactile-secondary font-mono"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
                  >
                    <ArrowLeft size={15} /> <span>{isDe ? "VORHERIGES:" : "PREVIOUS:"} {prevProject.label}</span>
                  </Link>
                ) : (
                  <div />
                )}

                <Link
                  href={projectsUrl}
                  className="font-mono"
                  style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", textDecoration: "underline" }}
                >
                  {isDe ? "Alle Projekte Übersicht" : "All Projects Index"}
                </Link>

                {nextProject ? (
                  <Link
                    href={getLocalizedPath(nextProject.href, activeLocale)}
                    className="btn-tactile-primary font-mono"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
                  >
                    <span>{isDe ? "NÄCHSTES:" : "NEXT:"} {nextProject.label}</span> <ArrowRight size={15} />
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </article>
          </div>
        </div>
      </main>

      <Footer locale={activeLocale} />

      <style suppressHydrationWarning>{`
        .doc-layout-grid {
          display: grid;
          grid-template-columns: 280px minmax(0, 1fr);
          gap: 3.5rem;
          align-items: start;
          width: 100%;
        }

        /* Static sticky sidebar while reading long article */
        .doc-sidebar {
          position: -webkit-sticky;
          position: sticky;
          top: 5rem;
          align-self: flex-start;
          height: fit-content;
          max-height: calc(100vh - 6.5rem);
          overflow-y: auto;
          z-index: 40;
        }

        .doc-article {
          width: 100%;
          min-width: 0;
        }

        .doc-mobile-chapter-bar {
          display: none;
        }

        @media (max-width: 1100px) {
          .doc-layout-grid {
            grid-template-columns: 230px minmax(0, 1fr);
            gap: 2.25rem;
          }
        }

        @media (max-width: 768px) {
          .doc-layout-grid {
            display: block !important;
          }

          .doc-sidebar {
            display: none !important;
          }

          .doc-mobile-chapter-bar {
            display: block !important;
            position: sticky;
            top: 60px;
            z-index: 35;
            padding: 0.75rem 0;
            background: var(--bg-canvas);
          }

          .doc-article {
            max-width: 100% !important;
            margin-top: 1rem;
          }
        }
      `}</style>
    </div>
  );
}
