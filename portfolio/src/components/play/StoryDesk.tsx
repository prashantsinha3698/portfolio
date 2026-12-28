"use client";

import { useRef, useState } from "react";
import type { StoryChapter } from "@/locales/types";
import { smoothScrollTo } from "@/lib/scroll";
import type { DeskScene } from "./deskScene";
import { usePinnedScene } from "./usePinnedScene";
import "./about.css";

const copy = {
  en: {
    title: "My story, one thing at a time",
    lead: "Every chapter puts something on my desk. Scroll to fill it. You can pick things up and throw them.",
    learned: "What I learned",
    tip: "Drag things around. Tap one to read its chapter.",
  },
  de: {
    title: "Mein Weg, Stück für Stück",
    lead: "Jedes Kapitel legt etwas auf meinen Schreibtisch. Beim Scrollen wird er voll. Sie können alles anfassen und werfen.",
    learned: "Was ich gelernt habe",
    tip: "Ziehen Sie daran. Antippen führt zum Kapitel.",
  },
};

/** The records are written as "• Institution: GEC Raipur". */
const record = (item: string) => {
  const [name, ...rest] = item.replace(/^•\s*/, "").split(":");
  return [name.trim(), rest.join(":").trim()] as const;
};

/** The chapters are ordinary text that scrolls by. The desk stays in view and shows what each one left behind. */
export default function StoryDesk({ chapters, isDe }: { chapters: StoryChapter[]; isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(-1);

  const goTo = (i: number) => {
    const el = items.current[i];
    if (!el) return;
    const top = innerWidth <= 900 ? innerHeight * 0.44 + 84 : innerHeight * 0.2;
    smoothScrollTo(el.getBoundingClientRect().top + scrollY - top, { duration: 700 });
  };

  const { mode, ready } = usePinnedScene<DeskScene>(
    root,
    host,
    (el, onLost) => import("./deskScene").then((m) => m.buildDesk(el, { onLost, onPick: goTo })),
    (_, scene) => {
      const line = innerHeight * (innerWidth <= 900 ? 0.8 : 0.6);
      let now = -1;
      items.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < line) now = i; });
      const last = items.current[chapters.length - 1]?.getBoundingClientRect();
      scene.show(now, !!last && last.top + last.height * 0.45 < innerHeight * 0.5);
      setActive(now);
    }
  );

  return (
    <section ref={root} className="dk" data-mode={mode} data-ready={ready} aria-labelledby="story">
      <div className="dk-stage" aria-hidden="true">
        <div ref={host} className="dk-host" />
        <p className="dk-tip">{c.tip}</p>
      </div>
      <div className="dk-text">
        <header>
          <h2 id="story" className="font-display">{c.title}</h2>
          {mode !== "flat" && <p>{c.lead}</p>}
        </header>
        <ol>
          {chapters.map((x, i) => (
            <li key={x.id} ref={(el) => { items.current[i] = el; }} data-on={mode !== "scene" || !ready || i === active}>
              <p className="dk-when font-display">{x.period}</p>
              <h3>{x.title}</h3>
              {x.paragraphs.map((p) => <p key={p}>{p}</p>)}
              <p className="dk-learned"><b>{c.learned}</b> {x.whatILearned}</p>
              <dl>
                {x.recordItems.map((item) => {
                  const [name, value] = record(item);
                  return <div key={item}><dt>{name}</dt><dd>{value}</dd></div>;
                })}
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
