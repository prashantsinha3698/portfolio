"use client";

import { useEffect, type RefObject } from "react";
import { detectPerfTier } from "@/lib/perfTier";

type Tools = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };

let tools: Promise<Tools> | null = null;

/** Fetched once, after the page is readable, and only on the pages that scroll-animate. */
function loadGsap(): Promise<Tools> {
  tools ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    // Phones resize the page when the address bar slides away. Re-measuring then would make it jump.
    ScrollTrigger.config({ ignoreMobileResize: true });
    return { gsap, ScrollTrigger };
  });
  return tools;
}

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs `build` with GSAP once `scope` is on the page, and undoes all of it on unmount.
 * People who ask for less motion get the page as it is written, so `build` never runs for them.
 */
export function useScrollAnimation(scope: RefObject<HTMLElement | null>, build: (tools: Tools, root: HTMLElement) => void) {
  useEffect(() => {
    const root = scope.current;
    if (!root || prefersStill()) return;
    let context: gsap.Context | undefined;
    let gone = false;
    loadGsap().then((loaded) => {
      if (gone) return;
      context = loaded.gsap.context(() => build(loaded, root), root);
    });
    return () => {
      gone = true;
      context?.revert();
    };
    // `build` describes a fixed animation, so it is only needed once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);
}

let webgl: boolean | null = null;

/** 3D is for devices that can draw it smoothly, and for people who have not asked for less motion. */
export function canRun3D(): boolean {
  if (prefersStill() || detectPerfTier() === "low") return false;
  if (webgl === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
