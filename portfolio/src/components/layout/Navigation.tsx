"use client";

import React, { useState, useEffect } from "react";
import { pixelSwitch } from "@/lib/pixelSwitch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun, Menu, X, Download } from "lucide-react";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { getLocaleFromPathname, getTranslation } from "@/locales";

/** The one menu of the site. It sits in the root layout, so it never changes or reloads between pages. */
export default function Navigation() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const activeLocale = getLocaleFromPathname(pathname);
  const t = getTranslation(activeLocale);
  const nav = t.nav;

  const isDe = activeLocale === "de";
  const basePrefix = isDe ? "/de" : "";
  const homePath = isDe ? "/de" : "/";

  const navLinks = [
    { href: homePath, label: nav.home },
    { href: `${basePrefix}/projects`, label: nav.projects },
    { href: `${basePrefix}/experience`, label: nav.experience },
    { href: `${basePrefix}/skills`, label: nav.skills },
    { href: `${basePrefix}/education`, label: nav.education },
    { href: `${basePrefix}/about`, label: nav.about },
    { href: `${basePrefix}/contact`, label: nav.contact },
  ];

  useEffect(() => {
    const currentTheme =
      (document.documentElement.getAttribute("data-theme") as "light" | "dark") || "light";
    setTheme(currentTheme);

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile drawer upon route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when the mobile menu is open to eliminate jank
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // ignore
    }
    pixelSwitch(e.currentTarget, nextTheme === "dark" ? "#0e1012" : "#f5f0e8", () =>
      document.documentElement.setAttribute("data-theme", nextTheme),
    );
  };

  const isLinkActive = (href: string) => {
    if (href === "/" || href === "/de") return pathname === href;
    return pathname.startsWith(href);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header
        role="banner"
        className="notranslate"
        translate="no"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          width: "100%",
          zIndex: 900,
          viewTransitionName: "site-header",
          background: "var(--bg-canvas)",
          borderBottom: "1px solid var(--border-primary)",
          transition: "box-shadow var(--motion-fast)",
          boxShadow: scrolled ? "0 2px 8px rgba(0, 0, 0, 0.06)" : "none",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "3.75rem",
            gap: "0.75rem",
          }}
        >
          {/* Brand Identity / Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexShrink: 0 }}>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="show-mobile-btn nav-square-btn"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <Link
              href={homePath}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                textDecoration: "none",
                minWidth: 0,
              }}
            >
              <span
                className="font-display"
                suppressHydrationWarning
                style={{
                  fontSize: "clamp(0.95rem, 2.5vw, 1.08rem)",
                  letterSpacing: "-0.02em",
                  color: "var(--ink-primary)",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                PRASHANT SINHA
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav
            role="navigation"
            aria-label="Main navigation"
            className="font-mono hide-mobile-nav"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1.25rem",
              fontSize: "0.82rem",
              fontWeight: 500,
              letterSpacing: "0.02em",
            }}
          >
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);


              return (
                <Link
                  key={link.href}
                  href={link.href}
                  suppressHydrationWarning
                  style={{
                    color: active ? "var(--accent-primary)" : "var(--ink-secondary)",
                    fontWeight: active ? 700 : 500,
                    position: "relative",
                    padding: "0.25rem 0",
                    transition: "color var(--motion-fast)",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) e.currentTarget.style.color = "var(--ink-primary)";
                  }}
                  onMouseLeave={(e) => {
                    if (!active) e.currentTarget.style.color = "var(--ink-secondary)";
                  }}
                >
                  <span suppressHydrationWarning>{link.label}</span>
                  {active && (
                    <span
                      style={{
                        position: "absolute",
                        bottom: -2,
                        left: 0,
                        right: 0,
                        height: 2,
                        background: "var(--accent-primary)",
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Utility Controls: Language Switcher + Resume CTA + Theme Toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
            <LanguageSwitcher />

            <a
              href="/resume.pdf"
              download="Prashant_Sinha_Resume.pdf"
              className="btn-tactile-primary nav-resume-cta"
              title="Download Verified Curriculum Vitae (PDF)"
              aria-label={nav.resume}
              style={{
                height: "38px",
                minHeight: "38px",
                padding: "0 0.85rem",
                fontSize: "0.76rem",
              }}
            >
              <Download size={13} />
              <span className="hide-resume-text">{nav.resume}</span>
            </a>

            <button
              onClick={toggleTheme}
              className="nav-square-btn"
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Header Spacer */}
      <div style={{ height: "3.75rem", width: "100%", flexShrink: 0 }} aria-hidden="true" />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-label="Mobile navigation menu"
          style={{
            position: "fixed",
            top: "3.75rem",
            left: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            maxWidth: "100vw",
            boxSizing: "border-box",
            background: "var(--bg-canvas)",
            zIndex: 899,
            padding: "1.5rem 1.25rem 2rem",
            borderTop: "1px solid var(--border-primary)",
            display: "flex",
            flexDirection: "column",
            gap: "0.6rem",
            overflowY: "auto",
            overflowX: "hidden",
          }}
          className="font-mono"
        >
          {/* Mobile Language Switcher */}
          <div style={{ marginBottom: "0.5rem" }}>
            <div
              style={{
                fontSize: "0.72rem",
                color: "var(--ink-muted)",
                letterSpacing: "0.06em",
                marginBottom: "0.4rem",
                fontWeight: 700,
              }}
            >
              LANGUAGE / SPRACHE
            </div>
            <LanguageSwitcher isMobile />
          </div>

          {navLinks.map((link) => {
            const active = isLinkActive(link.href);


            return (
              <Link
                key={link.href}
                href={link.href}
                suppressHydrationWarning
                onClick={() => setMobileOpen(false)}
                style={{
                  fontSize: "1.1rem",
                  color: active ? "var(--accent-primary)" : "var(--ink-primary)",
                  fontWeight: active ? 700 : 500,
                  padding: "0.75rem 0.5rem",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  boxSizing: "border-box",
                  width: "100%",
                }}
              >
                <span suppressHydrationWarning style={{ whiteSpace: "nowrap" }}>{link.label}</span>
                {active && (
                  <span
                    className="font-mono"
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--accent-primary)",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                      flexShrink: 0,
                    }}
                  >
                    {nav.activeBadge}
                  </span>
                )}
              </Link>
            );
          })}

          <a
            href="/resume.pdf"
            download="Prashant_Sinha_Resume.pdf"
            className="btn-tactile-primary"
            style={{
              marginTop: "1rem",
              width: "100%",
              justifyContent: "center",
              fontSize: "0.85rem",
              minHeight: "44px",
            }}
          >
            <Download size={16} />
            <span>{nav.downloadResume}</span>
          </a>
        </div>
      )}

      <style suppressHydrationWarning>{`
        .nav-square-btn {
          width: 38px;
          height: 38px;
          min-width: 38px;
          min-height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--border-primary);
          background: var(--bg-surface);
          color: var(--ink-primary);
          box-shadow: 2px 2px 0 var(--shade);
          transition: transform var(--motion-fast), box-shadow var(--motion-fast);
          cursor: pointer;
        }
        .nav-square-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 0 0 0 var(--shade);
        }
        .show-mobile-btn {
          display: none;
        }
        @media (max-width: 1240px) {
          .hide-mobile-nav {
            gap: 0.85rem !important;
          }
        }
        /* Eight links and the buttons need this much room in German. */
        @media (max-width: 1140px) {
          .hide-mobile-nav {
            display: none !important;
          }
          .show-mobile-btn {
            display: flex !important;
          }
        }
        @media (max-width: 600px) {
          .nav-resume-cta {
            width: 38px !important;
            height: 38px !important;
            min-width: 38px !important;
            min-height: 38px !important;
            padding: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            box-shadow: 2px 2px 0 var(--shade) !important;
            box-sizing: border-box !important;
          }
          .hide-resume-text {
            display: none !important;
          }
          .lang-switcher-desktop {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
