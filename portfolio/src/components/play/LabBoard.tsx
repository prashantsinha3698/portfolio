"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { smoothScrollTo } from "@/lib/scroll";
import { prefersStill, useScrollAnimation } from "@/components/showcase/scroll";
import "./lab.css";

export interface Lab {
  semester: number;
  session: string;
  code: string;
  name: string;
  marks: string;
  grade: string;
  credits: number;
  ects: number;
  category: string;
  description: string;
}

/* The board is laid out in units: 460 high, and as wide as eight semesters need. */
const HIGH = 460;
const START = 470;
const ZONE = 560;
const END = 470;
const CHIP = { w: 196, h: 96 };
const TOP = 46;
const LOW = 318;
const SWITCH = 372;

export const KINDS: Record<string, { color: string; en: string; de: string }> = {
  "Microprocessors & VLSI": { color: "#8cc3d4", en: "Microprocessors & VLSI", de: "Mikroprozessoren & VLSI" },
  Communications: { color: "#ff8a6b", en: "Communications", de: "Nachrichtentechnik" },
  Electronics: { color: "#ecb937", en: "Electronics", de: "Elektronik" },
  "Computing & Projects": { color: "#b7a4ff", en: "Computing & projects", de: "Informatik & Projekte" },
};

const copy = {
  en: {
    label: "My lab courses as a circuit board",
    title: "Four years, one circuit",
    lead: "Every chip is a lab course I took: 28 labs and two projects. Scroll to switch on the current. The scope below draws the marks.",
    leadStill: "Every chip is a lab course I took: 28 labs and two projects. Push the board sideways and press a chip to read about it.",
    sem: "Semester",
    marks: "Marks",
    grade: "Grade",
    credits: "Credits",
    end: "Final CPI",
    endNote: "First division",
    waiting: "No signal yet",
    waitingNote: "Scroll down to let the current reach the first chip.",
    scope: "Marks of all labs, in per cent. Click to go to a lab.",
  },
  de: {
    label: "Meine Laborkurse als Platine",
    title: "Vier Jahre, ein Stromkreis",
    lead: "Jeder Chip ist ein Laborkurs aus meinem Studium: 28 Praktika und zwei Projekte. Scrollen schaltet den Strom ein. Das Oszilloskop unten zeichnet die Punkte.",
    leadStill: "Jeder Chip ist ein Laborkurs aus meinem Studium: 28 Praktika und zwei Projekte. Die Platine lässt sich seitlich schieben, ein Druck auf einen Chip zeigt mehr.",
    sem: "Semester",
    marks: "Punkte",
    grade: "Note",
    credits: "Credits",
    end: "Abschluss-CPI",
    endNote: "First Division",
    waiting: "Noch kein Signal",
    waitingNote: "Scrollen Sie weiter, bis der Strom den ersten Chip erreicht.",
    scope: "Punkte aller Praktika in Prozent. Ein Klick führt zum Praktikum.",
  },
};

export const percent = (marks: string) => {
  const [got, of] = marks.split("/").map(Number);
  return (got / of) * 100;
};
/** "Digital Logic Design (Lab)" is a chip called "Digital Logic Design". */
const short = (name: string) => name.replace(/\s*\((Lab|Labor)\)$/, "").replace(/ Lab$/, "");

/** The copper line through the board changes height at every semester, at 45 degrees. */
const level = (zone: number) => (zone % 2 ? 246 : 214);

interface Placed extends Lab { x: number; top: boolean; bus: number }

export default function LabBoard({ labs, isDe }: { labs: Lab[]; isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const scope = useRef<HTMLCanvasElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const [live, setLive] = useState(-1);
  const [picked, setPicked] = useState<number | null>(null);
  const [still, setStill] = useState(false);
  // Without the scroll animation everything is switched on from the start.
  useEffect(() => { if (prefersStill()) { setStill(true); setPicked(0); } }, []);

  const placed = useMemo<Placed[]>(() => {
    const out: Placed[] = [];
    for (const semester of new Set(labs.map((l) => l.semester))) {
      const mine = labs.filter((l) => l.semester === semester);
      const spots = mine.length === 4 ? [122, 200, 372, 450] : [122, 285, 440];
      mine.forEach((lab, i) => out.push({ ...lab, x: START + (semester - 1) * ZONE + spots[i], top: i % 2 === 0, bus: level(semester - 1) }));
    }
    return out;
  }, [labs]);
  const semesters = useMemo(() => [...new Map(labs.map((l) => [l.semester, l.session])).entries()], [labs]);
  const width = START + semesters.length * ZONE + END;
  const last = width - 250;

  const bus = useMemo(() => {
    let d = `M${SWITCH} ${level(0)}`;
    semesters.forEach((_, i) => {
      if (!i) return;
      const x = START + i * ZONE;
      d += `H${x - 16}L${x + 16} ${level(i)}`;
    });
    return `${d}H${last}`;
  }, [semesters, last]);
  const branches = placed.map((p) => `M${p.x} ${p.bus}V${p.top ? TOP + CHIP.h : LOW}`).join("");

  useScrollAnimation(root, ({ gsap }, el) => {
    const plate = board.current!;
    const canvas = scope.current!;
    const now = { p: 0 };
    let head = 0;
    let on = -1;
    const unit = () => plate.offsetWidth / width;

    const run = () => {
      const u = unit();
      const travel = Math.max(0, plate.offsetWidth - el.querySelector<HTMLElement>(".lb-window")!.clientWidth);
      head = SWITCH - 40 + (last - SWITCH + 60) * now.p;
      plate.style.transform = `translate3d(${(-travel * now.p).toFixed(1)}px,0,0)`;
      plate.style.setProperty("--head", `${(head * u).toFixed(1)}px`);
      const zone = Math.min(semesters.length - 1, Math.max(0, Math.floor((head - START) / ZONE)));
      plate.style.setProperty("--spark", `${(level(zone) * u).toFixed(1)}px`);
      let next = -1;
      placed.forEach((p, i) => {
        const lit = p.x <= head;
        if (lit) next = i;
        const chip = chips.current[i];
        if (chip && (chip.dataset.on === "true") !== lit) chip.dataset.on = String(lit);
      });
      plate.dataset.done = String(head >= last);
      plate.dataset.power = String(now.p > 0.004);
      if (next !== on) {
        on = next;
        setLive(next);
        setPicked(null);
      }
    };

    gsap.to(now, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top 60px", end: "bottom bottom", scrub: 0.45, invalidateOnRefresh: true, onRefresh: run },
      onUpdate: run,
    });
    run();

    // The scope keeps humming while it is on the screen.
    const ctx = canvas.getContext("2d")!;
    let time = 0;
    let visible = false;
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    seen.observe(canvas);
    const draw = (_: number, ms: number) => {
      if (!visible) return;
      time += ms / 1000;
      drawScope(ctx, canvas, placed, on, Math.min(1, Math.max(0, (head - SWITCH) / (last - SWITCH))), time);
    };
    gsap.ticker.add(draw);
    return () => { seen.disconnect(); gsap.ticker.remove(draw); };
  });

  /** Scrolls the page to where the current reaches this chip. */
  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const p = (placed[i].x + 14 - (SWITCH - 40)) / (last - SWITCH + 60);
    smoothScrollTo(el.getBoundingClientRect().top + scrollY - 60 + p * (el.offsetHeight - innerHeight + 60), { duration: 700 });
  };
  const onScope = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left - PAD) / (r.width - PAD * 2)) * placed.length);
    goTo(Math.min(placed.length - 1, Math.max(0, i)));
  };

  const shown = picked ?? live;
  const lab = placed[shown];

  return (
    <section ref={root} className="lb" aria-label={c.label} style={{ "--wide": width } as CSSProperties}>
      <div className="lb-stage">
        <div className="lb-window">
          <div className="lb-board" ref={board} data-power={still}>
            <svg className="lb-copper" viewBox={`0 0 ${width} ${HIGH}`} aria-hidden="true">
              <g className="lb-silk">
                <path d={`M30 18H${width - 60}l16 16V${HIGH - 34}l-16 16H30`} />
                <path d={`M30 28H${width - 66}l12 12V${HIGH - 40}l-12 12H30`} />
                {semesters.map(([n], i) => (
                  <g key={n} transform={`translate(${START + i * ZONE} 0)`}>
                    <path d="M0 60V170M0 300V410" strokeDasharray="5 7" />
                    <path d="M262 186h12v-9h22v18h-22v-9M296 186h12" />
                    <path d="M510 296h14M524 284v24M532 284v24M532 296h14" transform="translate(-6 -122)" />
                  </g>
                ))}
              </g>
              <path className="lb-off" d={bus + branches} />
              {placed.map((p) => <circle key={p.code} className="lb-via" cx={p.x} cy={p.bus} r="9" />)}
            </svg>
            <div className="lb-live" aria-hidden="true">
              <svg className="lb-copper" viewBox={`0 0 ${width} ${HIGH}`}>
                <path className="lb-on" d={bus + branches} />
                {placed.map((p) => <circle key={p.code} className="lb-via-on" cx={p.x} cy={p.bus} r="8" />)}
              </svg>
            </div>
            <i className="lb-spark" aria-hidden="true" />

            <header className="lb-start">
              <h2 className="font-display">{c.title}</h2>
              <p>{still ? c.leadStill : c.lead}</p>
            </header>
            <span className="lb-switch" aria-hidden="true"><i /></span>

            {semesters.map(([n, session], i) => (
              <p key={n} className="lb-sem" style={{ "--x": START + i * ZONE + 12 } as CSSProperties}>
                <b className="font-display">{n}</b>
                <span>{c.sem}</span>
                <small>{session}</small>
              </p>
            ))}

            {placed.map((p, i) => (
              <button
                key={p.code}
                ref={(el) => { chips.current[i] = el; }}
                type="button"
                className="lb-chip"
                data-side={p.top ? "top" : "low"}
                aria-pressed={shown === i}
                aria-label={`${p.name}, ${c.marks} ${p.marks}`}
                style={{ "--x": p.x - CHIP.w / 2, "--y": p.top ? TOP : LOW, "--led": KINDS[p.category]?.color } as CSSProperties}
                onClick={() => setPicked(i)}
                onFocus={(e) => { if (!still && e.currentTarget.matches(":focus-visible")) goTo(i); }}
              >
                <span>{short(p.name)}</span>
                <small>{p.marks}</small>
              </button>
            ))}

            <div className="lb-end">
              <small>{c.end}</small>
              <b className="font-vt323">{isDe ? "7,62" : "7.62"}</b>
              <span>{c.endNote}</span>
            </div>
          </div>
        </div>

        <div className="lb-hud">
          <canvas ref={scope} className="lb-scope" role="img" aria-label={c.scope} title={c.scope} onPointerDown={onScope} />
          <div className="lb-read" key={shown} style={{ "--led": lab ? KINDS[lab.category]?.color : "transparent" } as CSSProperties}>
            {lab ? (
              <>
                <h3>{lab.name}</h3>
                <p className="lb-facts">
                  <span>{c.marks} <b>{lab.marks}</b></span>
                  <span>{c.grade} <b>{lab.grade}</b></span>
                  <span>{c.credits} <b>{lab.credits}</b></span>
                  <span>{KINDS[lab.category]?.[isDe ? "de" : "en"]}</span>
                </p>
                <p>{lab.description}</p>
              </>
            ) : (
              <>
                <h3>{c.waiting}</h3>
                <p>{c.waitingNote}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const PAD = 34;

/** One peak per lab, as high as its marks. The part the current hasn't reached yet is a flat line. */
function drawScope(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, labs: Placed[], on: number, reach: number, time: number) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const low = h - 16;
  const y = (pct: number) => low - ((pct - 70) / 32) * (h - 34);
  const slot = (w - PAD * 2) / labs.length;
  const at = (i: number) => PAD + (i + 0.5) * slot;

  ctx.font = "500 11px ui-monospace, Menlo, monospace";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 1;
  for (const pct of [70, 80, 90, 100]) {
    ctx.strokeStyle = "rgb(140 230 180 / 0.16)";
    ctx.beginPath();
    ctx.moveTo(PAD, y(pct));
    ctx.lineTo(w - 8, y(pct));
    ctx.stroke();
    ctx.fillStyle = "rgb(170 235 200 / 0.75)";
    ctx.fillText(String(pct), 8, y(pct));
  }

  const beat = 0.5 + Math.sin(time * 5) * 0.5;
  ctx.beginPath();
  const wide = Math.max(3.2, slot * 0.24);
  for (let x = PAD; x <= w - 8; x += 1.5) {
    let v = 70 + Math.sin(x * 0.22 + time * 9) * 0.35;
    const near = Math.round((x - PAD) / slot - 0.5);
    for (let i = Math.max(0, near - 2); i <= Math.min(on, near + 2); i++) {
      const d = (x - at(i)) / wide;
      v += (percent(labs[i].marks) - 70) * Math.exp(-d * d);
    }
    if (x === PAD) ctx.moveTo(x, y(v));
    else ctx.lineTo(x, y(v));
  }
  ctx.strokeStyle = "rgb(110 255 170 / 0.22)";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = "#8dffbf";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  for (let i = 0; i <= on; i++) {
    ctx.beginPath();
    ctx.arc(at(i), y(percent(labs[i].marks)), i === on ? 5 + beat : 3, 0, 7);
    ctx.fillStyle = KINDS[labs[i].category]?.color ?? "#fff";
    ctx.fill();
  }
  const x = PAD + reach * (w - PAD - 8);
  ctx.strokeStyle = "rgb(255 211 77 / 0.7)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, 6);
  ctx.lineTo(x, h - 6);
  ctx.stroke();
}
