"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Star } from "lucide-react";
import { smoothScrollTo } from "@/lib/scroll";
import type { LineScene } from "./lineScene";
import { usePinnedScene } from "./usePinnedScene";
import "./experience.css";

export interface Job { title: string; desc: string; sign: string }
export interface Role { title: string; period: string; years: string; account: string; region: string; jobs: Job[] }

/** The colours of the ten stops, the same ones the machines wear. */
const TONES = ["#ecb937", "#c0391e", "#5a3fc4", "#2e6b5b", "#8cc3d4", "#ecb937", "#2e6b5b", "#c0391e", "#5a3fc4", "#c0391e", "#ecb937"];
const LAST = 10;

const copy = {
  en: {
    stage: "My work as a production line",
    title: "Follow the parcel",
    start: "It rides past eight machines. Each one is something I built, fixed or looked after at Tata Consultancy Services, in the order it happened. Scroll to start the belt.",
    promoted: "Promoted",
    promotedText: "In January 2022, after two years as Assistant System Engineer, I became System Engineer and built enhancements for business units in Europe and Latin America.",
    end: "Delivered",
    endText: "Eight stamps, three years. The same work is written out below, for reading and printing.",
    skip: "Skip to the written version",
    of: (n: number) => `Machine ${n} of 8`,
    stops: "Machines",
    signs: { screen: "Open balances", sandbox: "SANDBOX", production: "PRODUCTION", promoted: "System Engineer" },
  },
  de: {
    stage: "Meine Arbeit als Fertigungslinie",
    title: "Folgen Sie dem Paket",
    start: "Es fährt an acht Maschinen vorbei. Jede steht für etwas, das ich bei Tata Consultancy Services gebaut, repariert oder betreut habe, in der richtigen Reihenfolge. Scrollen Sie, um das Band zu starten.",
    promoted: "Befördert",
    promotedText: "Im Januar 2022, nach zwei Jahren als Assistant System Engineer, wurde ich System Engineer und entwickelte Erweiterungen für Geschäftseinheiten in Europa und Lateinamerika.",
    end: "Geliefert",
    endText: "Acht Stempel, drei Jahre. Unten steht dieselbe Arbeit noch einmal ausgeschrieben, zum Lesen und Drucken.",
    skip: "Direkt zur geschriebenen Fassung",
    of: (n: number) => `Maschine ${n} von 8`,
    stops: "Maschinen",
    signs: { screen: "Offene Salden", sandbox: "SANDBOX", production: "PRODUKTION", promoted: "System Engineer" },
  },
};

export default function ProductionLine({ first, second, isDe }: { first: Role; second: Role; isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [stop, setStop] = useState(0);

  const { mode, ready, scene } = usePinnedScene<LineScene>(
    section,
    host,
    async (el, onLost) => {
      const { buildLine } = await import("./lineScene");
      return buildLine(
        el,
        { signs: ["", ...first.jobs.map((j) => j.sign), "", ...second.jobs.map((j) => j.sign), "2020 - 2022"], promoted: ["2022", c.signs.promoted], screen: c.signs.screen, sandbox: c.signs.sandbox, production: c.signs.production },
        {
          onLost,
          onNight: (much) => section.current?.style.setProperty("--night", much.toFixed(2)),
          panel: () => {
            const p = card.current;
            if (!p) return { left: 0, bottom: 0 };
            return el.clientWidth >= 900 ? { left: p.offsetLeft + p.offsetWidth, bottom: 0 } : { left: 0, bottom: el.clientHeight - p.offsetTop };
          },
        }
      );
    },
    (progress, built) => {
      const at = progress * LAST;
      built.ride(at);
      setStop(Math.round(at));
    }
  );

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY - 60;
    smoothScrollTo(top + (i / LAST) * (el.offsetHeight - innerHeight + 60), { duration: 900 });
  };

  if (mode === "flat") return null;

  const role = stop <= 4 ? first : second;
  const job = stop >= 1 && stop <= 4 ? first.jobs[stop - 1] : stop >= 6 && stop <= 9 ? second.jobs[stop - 6] : null;
  const number = stop < 5 ? stop : stop - 1;
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    scene.current?.look(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    e.currentTarget.style.cursor = scene.current?.over(e.clientX, e.clientY) ? "pointer" : "default";
  };

  return (
    <section
      ref={section}
      className="pl"
      data-ready={ready}
      aria-label={c.stage}
      style={{ "--c": TONES[stop] } as CSSProperties}
    >
      <div className="pl-stage">
        <div
          ref={host}
          className="pl-view"
          aria-hidden="true"
          onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={(e) => {
            const p = press.current;
            press.current = null;
            if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 9) scene.current?.tap(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => { if (e.pointerType === "mouse") point(e); }}
          onPointerLeave={() => scene.current?.look(0, 0)}
        />
        <div className="pl-card" ref={card}>
          <div className="pl-words" key={stop}>
            {job ? (
              <>
                <p className="pl-step"><b>{number}</b> {c.of(number)}</p>
                <h2 className="font-display">{job.title}</h2>
                <p>{job.desc}</p>
              </>
            ) : (
              <>
                {stop === 5 && <p className="pl-step"><b><Star size={14} aria-hidden="true" fill="currentColor" /></b> {second.years}</p>}
                <h2 className="font-display">{stop === 0 ? c.title : stop === 5 ? c.promoted : c.end}</h2>
                <p>{stop === 0 ? c.start : stop === 5 ? c.promotedText : c.endText}</p>
                {stop === 0 && <a className="pl-skip" href="#roles">{c.skip}</a>}
              </>
            )}
          </div>
          <p className="pl-role"><b>{role.title}</b><span>{role.period}</span></p>
          <ol className="pl-stops" aria-label={c.stops}>
            {TONES.slice(1, LAST).map((tone, i) => {
              const at = i + 1;
              const name = at === 5 ? c.promoted : at < 5 ? first.jobs[at - 1].title : second.jobs[at - 6].title;
              return (
                <li key={at}>
                  <button type="button" onClick={() => goTo(at)} aria-label={name} title={name} aria-current={stop === at || undefined} data-done={stop >= at} style={{ "--c": tone } as CSSProperties}>
                    {at === 5 ? <Star size={12} aria-hidden="true" fill="currentColor" /> : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
