"use client";

import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";

interface ProjectShotProps {
  /** Same id on the card and on the case study: that is what lets the picture travel between them. */
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Makes the picture a link to the case study. */
  href?: string;
  linkLabel?: string;
  /**
   * Set to false on a copy that CSS is hiding. Only one mounted picture may hold
   * the id, so when two copies trade places, one parent must flip both together.
   */
  active?: boolean;
  /** For the case study, where the picture is on screen straight away. */
  eager?: boolean;
}

export default function ProjectShot({ id, src, width, height, alt, href, linkLabel, active = true, eager = false }: ProjectShotProps) {
  const picture = (
    // React claims a name on mount and frees it only on unmount, so the key
    // remounts the picture when the active copy changes. Renaming in place would
    // leave both copies holding the name.
    <ViewTransition
      key={active ? "active" : "inactive"}
      name={active ? `project-${id}` : undefined}
      share="project-shot"
      default="none"
    >
      <span className="project-shot">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          // The same on every page, so the browser reuses the file it already has
          // and the picture is ready the moment it starts to move.
          sizes="(max-width: 1100px) 92vw, 52vw"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding={eager ? "sync" : "async"}
        />
      </span>
    </ViewTransition>
  );

  return href ? (
    <Link href={href} className="project-shot-link" aria-label={linkLabel}>
      {picture}
    </Link>
  ) : (
    picture
  );
}
