"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import StatusBadge from "@/components/ui/StatusBadge";
import { useScrollAnimation } from "./scroll";

interface ShowHeroProps {
  name: string;
  tagline: string;
  status: string;
  crumb: { href: string; label: string };
  actions?: ReactNode;
  skip: { label: string; onClick: () => void };
  children: ReactNode;
}

/** The product's name as large as the screen allows, then its picture, which grows as the page scrolls. */
export default function ShowHero({ name, tagline, status, crumb, actions, skip, children }: ShowHeroProps) {
  const ref = useRef<HTMLElement>(null);

  useScrollAnimation(ref, ({ gsap }, root) => {
    const media = root.querySelector(".show-hero-media");
    if (!media) return;
    gsap.to(media, {
      scale: 1,
      ease: "none",
      scrollTrigger: { trigger: ".show-hero-stage", start: "top 85%", end: "center center", scrub: true },
    });
  });

  return (
    <header ref={ref} className="show-hero">
      <div className="show-hero-head">
        <nav className="show-crumb" aria-label="Breadcrumb">
          <Link href={crumb.href}>{crumb.label}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{name}</span>
        </nav>
        <h1>{name}</h1>
        <div className="show-hero-intro">
          <p>{tagline}</p>
          <div>
            <StatusBadge status={status} />
            {actions && <div className="project-doc-actions show-hero-actions">{actions}</div>}
            <button type="button" className="show-skip" onClick={skip.onClick}>
              {skip.label}
            </button>
          </div>
        </div>
      </div>
      <div className="show-hero-stage">
        <div className="show-hero-media">{children}</div>
      </div>
    </header>
  );
}
