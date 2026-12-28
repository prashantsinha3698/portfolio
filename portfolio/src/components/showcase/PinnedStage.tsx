"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { smoothScrollTo } from "@/lib/scroll";
import type { StageBuilder, StageView } from "./scenes/runtime";
import { canRun3D, useScrollAnimation } from "./scroll";

interface PinnedStageProps {
  /** Read out in place of the picture. */
  label: string;
  steps: { title: string; text: string }[];
  /** A still of the scene: shown while it loads, and instead of it where 3D would not run well. */
  poster: string;
  scene: () => Promise<StageBuilder>;
  stepLabel: (n: number) => string;
}

/** A 3D scene that stays put while the reader scrolls through its steps. */
export default function PinnedStage({ label, steps, poster, scene, stepLabel }: PinnedStageProps) {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<StageView | null>(null);
  /** How far the reader is through the stage, counted in steps. */
  const progress = useRef({ t: 0 });
  const [step, setStep] = useState(0);
  // Decided once the page is running: nobody knows on the server what the device can do.
  const [mode, setMode] = useState<"waiting" | "scene" | "still">("waiting");
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const drawable = canRun3D();
    setMode(drawable ? "scene" : "still");
    if (!drawable) return;
    // The scene is a big download, so it waits until the reader has started scrolling and is about a screen away.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNear(true);
      },
      { rootMargin: "120% 0px" }
    );
    const watch = () => observer.observe(el);
    if (window.scrollY > 0) watch();
    else window.addEventListener("scroll", watch, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", watch);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!near || !host.current) return;
    const el = host.current;
    let gone = false;
    scene()
      .then((build) => (gone ? null : build(el)))
      .then((opened) => {
        if (!opened) return;
        if (gone) return opened.dispose();
        view.current = opened;
        opened.frame(progress.current.t);
      })
      // The still picture and the captions stay, so the page still makes sense.
      .catch(() => setMode("still"));
    return () => {
      gone = true;
      view.current?.dispose();
      view.current = null;
    };
    // `scene` always loads the same thing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near]);

  useScrollAnimation(section, ({ gsap }, root) => {
    const n = steps.length;
    gsap.to(progress.current, {
      t: n,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.5 },
      onUpdate: () => {
        // The caption changes just before the scene settles on the new subject.
        setStep(Math.min(n - 1, Math.floor(progress.current.t + 0.1)));
        view.current?.frame(progress.current.t);
      },
    });
  });

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    smoothScrollTo(top + ((i + 0.5) / steps.length) * (el.offsetHeight - window.innerHeight), { duration: 700 });
  };

  return (
    <section ref={section} className="pin" data-mode={mode} style={{ "--steps": steps.length } as React.CSSProperties} aria-label={label}>
      <div className="pin-stage">
        <div className="pin-view" ref={host} aria-hidden="true">
          <Image className="pin-poster" src={poster} fill alt="" sizes="100vw" loading="lazy" />
        </div>
        <div className="pin-caption">
          <ol className="pin-steps">
            {steps.map((s, i) => (
              <li key={s.title} data-on={i === step}>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="pin-ticks">
            {steps.map((s, i) => (
              <button key={s.title} type="button" onClick={() => goTo(i)} data-on={i <= step} aria-current={i === step} aria-label={`${stepLabel(i + 1)}: ${s.title}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
