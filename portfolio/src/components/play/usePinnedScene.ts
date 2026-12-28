"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { canRun3D } from "@/components/showcase/scroll";

/**
 * A 3D scene inside a sticky stage, driven by how far its section has been scrolled.
 * `mode` is "flat" where 3D would not run well or the reader asked for less motion: the page then shows its plain version.
 */
export function usePinnedScene<T extends { dispose(): void }>(
  section: RefObject<HTMLElement | null>,
  host: RefObject<HTMLElement | null>,
  build: (host: HTMLElement, onLost: () => void) => Promise<T>,
  onProgress: (progress: number, scene: T) => void
) {
  const scene = useRef<T | null>(null);
  const [mode, setMode] = useState<"waiting" | "scene" | "flat">("waiting");
  const [ready, setReady] = useState(false);
  const report = useRef(onProgress);

  useEffect(() => { report.current = onProgress; });
  useEffect(() => { setMode(canRun3D() ? "scene" : "flat"); }, []);

  useEffect(() => {
    const root = section.current;
    const el = host.current;
    if (mode !== "scene" || !root || !el) return;
    let gone = false;
    let undo = () => {};
    const start = () =>
      Promise.all([build(el, () => setMode("flat")), import("gsap"), import("gsap/ScrollTrigger")])
        .then(([built, { gsap }, { ScrollTrigger }]) => {
          if (gone) return built.dispose();
          gsap.registerPlugin(ScrollTrigger);
          ScrollTrigger.config({ ignoreMobileResize: true });
          scene.current = built;
          const trigger = ScrollTrigger.create({
            trigger: root,
            start: "top 60px",
            end: "bottom bottom",
            onUpdate: (self) => report.current(self.progress, built),
            onRefresh: (self) => report.current(self.progress, built),
          });
          report.current(trigger.progress, built);
          setReady(true);
          undo = () => { trigger.kill(); built.dispose(); };
        })
        .catch(() => { if (!gone) setMode("flat"); });

    // The scene is a download of its own, so it waits until it is less than a screen away.
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      start();
    }, { rootMargin: "90% 0px" });
    near.observe(root);
    return () => {
      gone = true;
      near.disconnect();
      undo();
      scene.current = null;
      setReady(false);
    };
    // What to build never changes while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return { mode, ready, scene };
}
