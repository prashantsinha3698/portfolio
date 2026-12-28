"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { useScrollAnimation } from "./scroll";

export interface RailShot {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  text: string;
}

/**
 * Screens side by side. On a wide screen, scrolling down moves them sideways.
 * Elsewhere, and for people who ask for less motion, it is a row to swipe.
 */
export default function ShotRail({ title, shots }: { title: string; shots: RailShot[] }) {
  const section = useRef<HTMLElement>(null);

  useScrollAnimation(section, ({ gsap }, root) => {
    gsap.matchMedia().add("(min-width: 901px) and (min-height: 600px)", () => {
      const track = root.querySelector<HTMLElement>(".rail-track")!;
      const distance = () => track.scrollWidth - track.clientWidth;
      root.dataset.pinned = "true";
      const measure = () => root.style.setProperty("--rail", `${distance()}px`);
      measure();
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true, onRefreshInit: measure },
      });
      return () => {
        delete root.dataset.pinned;
        root.style.removeProperty("--rail");
      };
    });
  });

  return (
    <section ref={section} className="rail">
      <div className="rail-view">
        <h2>{title}</h2>
        <ul className="rail-track" tabIndex={0} aria-label={title}>
          {shots.map((s) => (
            <li key={s.src} style={{ "--ratio": s.width / s.height } as CSSProperties}>
              <figure>
                <div className="rail-shot">
                  <Image src={s.src} width={s.width} height={s.height} alt={s.alt} sizes="(max-width: 900px) 84vw, 58vw" />
                </div>
                <figcaption>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
