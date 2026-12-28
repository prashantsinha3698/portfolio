"use client";

import Link from "next/link";
import { getImageProps } from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowRight, Download, ExternalLink } from "lucide-react";
import { smoothScrollTo } from "@/lib/scroll";
import type { Cartridge, ConsoleScene } from "./consoleScene";
import { usePinnedScene } from "./usePinnedScene";
import "./projects.css";

export interface Game { name: string; status: string; line: string; href: string; second: { label: string; href: string; icon?: "download" | "open" } }

const INK = "#17151a";
/** The size a television this small needs, made by the same service as every other picture here. */
const shot = (src: string, width: number, height: number) => getImageProps({ src, alt: "", width: 960, height: Math.round((960 * height) / width) }).props.src;

const copy = {
  en: {
    stage: "My projects as cartridges for a games console",
    title: "Pick a cartridge",
    start: "Three projects, one console. Scroll to plug them in one after the other, or choose one below.",
    skip: "Skip to the written version",
    idle: "INSERT A CARTRIDGE",
    details: "Details",
    choose: "Choose a project",
    tv: "Click the television for the next picture.",
    onyx: { state: "IN DEVELOPMENT", not: "Not live yet", drawn: "Drawing with invented prices", parts: ["Market data", "Cache", "Strategy", "Risk", "Orders"], again: "Finds its place again after a restart" },
  },
  de: {
    stage: "Meine Projekte als Module für eine Spielkonsole",
    title: "Wählen Sie ein Modul",
    start: "Drei Projekte, eine Konsole. Scrollen Sie, um sie nacheinander einzustecken, oder wählen Sie unten eines aus.",
    skip: "Direkt zur geschriebenen Fassung",
    idle: "MODUL EINSTECKEN",
    details: "Details",
    choose: "Projekt auswählen",
    tv: "Ein Klick auf den Fernseher zeigt das nächste Bild.",
    onyx: { state: "IN ENTWICKLUNG", not: "Noch nicht live", drawn: "Zeichnung mit erfundenen Preisen", parts: ["Marktdaten", "Cache", "Strategie", "Risiko", "Aufträge"], again: "Findet nach einem Neustart wieder an seinen Platz" },
  },
};
type Copy = (typeof copy)["en"];

const box = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const say = (c: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, color: string, most?: number) => { c.font = font; c.fillStyle = color; c.fillText(text, x, y, most); };

/** OnyxFlow has no screen to show yet, so its two pictures are drawn, and say so. */
const cartridges = (t: Copy): Cartridge[] => [
  {
    colour: "#5a3fc4",
    icon: "/projects/scoredeck/icon.png",
    label: (c, fonts, icon) => {
      box(c, "#fbf3df", 0, 0, 220, 200);
      box(c, "#2a1745", 0, 0, 220, 132);
      if (icon) c.drawImage(icon, 57, 13, 106, 106);
      say(c, "SCOREDECK", 110, 167, `400 44px ${fonts.display}`, INK, 200);
    },
    screens: [shot("/projects/scoredeck/desktop.webp", 2560, 1600), shot("/projects/scoredeck/game-dark.png", 2080, 1400), shot("/projects/scoredeck/race-dark.png", 2080, 1400)],
  },
  {
    colour: "#2e6b5b",
    label: (c, fonts) => {
      box(c, "#fbf3df", 0, 0, 220, 200);
      box(c, INK, 0, 0, 220, 132);
      ([[26, 74, 42, "#37c26d"], [60, 52, 48, "#37c26d"], [94, 40, 40, "#ff6a45"], [128, 46, 44, "#37c26d"], [162, 20, 50, "#37c26d"]] as const).forEach(([x, y, h, tone]) => { box(c, tone, x + 12, y - 12, 4, h + 24); box(c, tone, x, y, 28, h); });
      say(c, "ONYXFLOW", 110, 167, `400 44px ${fonts.display}`, INK, 200);
    },
    screens: [
      (c, w, h, fonts) => {
        box(c, "#0d1412", 0, 0, w, h);
        for (let i = 1; i < 6; i++) box(c, "rgb(141 255 191 / 0.1)", 0, i * 100, w, 2);
        let y = 400;
        [18, 34, -22, 40, 12, -30, -14, 46, 28, -18, 38, 22, -26, 30, 42, -12, 24].forEach((d, i) => {
          const x = 62 + i * 50, top = Math.min(y, y - d), tone = d > 0 ? "#37c26d" : "#ff6a45";
          box(c, tone, x + 13, top - 16, 4, Math.abs(d) + 32);
          box(c, tone, x, top, 30, Math.abs(d));
          y -= d;
        });
        say(c, t.onyx.state, w / 2, 86, `400 84px ${fonts.display}`, "#fbf3df", w - 80);
        say(c, t.onyx.not, w / 2, 152, `600 32px ${fonts.mono}`, "#ecb937", w - 80);
        say(c, t.onyx.drawn, w / 2, 204, `400 24px ${fonts.mono}`, "#9fb5ab", w - 80);
      },
      (c, w, h, fonts) => {
        box(c, "#0d1412", 0, 0, w, h);
        t.onyx.parts.forEach((name, i) => {
          const y = 104 + i * 80, x = 90 + i * 48;
          box(c, i === 3 ? "#c0391e" : "#2e6b5b", x, y, 560, 60);
          say(c, name, x + 280, y + 32, `400 44px ${fonts.display}`, "#fbf3df", 520);
          if (i < 4) box(c, "#ecb937", x + 590, y + 28, 8, 52);
        });
        say(c, t.onyx.again, w / 2, 58, `400 26px ${fonts.mono}`, "#9fb5ab", w - 80);
      },
    ],
  },
  {
    colour: "#ecb937",
    label: (c, fonts) => {
      box(c, "#fbf3df", 0, 0, 220, 200);
      box(c, "#0f4c55", 0, 0, 220, 132);
      c.lineWidth = 7; c.lineCap = "round"; c.strokeStyle = "#fbf3df";
      c.beginPath(); c.moveTo(30, 112); c.bezierCurveTo(38, 48, 96, 32, 190, 24); c.stroke();
      c.fillStyle = "#ecb937"; c.strokeStyle = INK; c.lineWidth = 4;
      c.beginPath(); c.arc(100, 43, 13, 0, 7); c.fill(); c.stroke();
      say(c, "QUANTFOLIO", 110, 167, `400 44px ${fonts.display}`, INK, 200);
    },
    screens: [shot("/projects/quantfolio/optimizer.webp", 1920, 1170), shot("/projects/quantfolio/dashboard.webp", 2304, 1296), shot("/projects/quantfolio/risk.webp", 2304, 1296)],
  },
];

/** The page scrolls a little past the last project, so that one gets to show all its pictures too. */
const SPAN = 3.28;
const TONES = ["#8cc3d4", "#5a3fc4", "#2e6b5b", "#ecb937"];

/** Projects as cartridges. Everything on it is also in the cards below, so without 3D it is simply left out. */
export default function Console({ games, isDe }: { games: Game[]; isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [now, setNow] = useState(0);

  const { mode, ready, scene } = usePinnedScene<ConsoleScene>(
    section,
    host,
    async (el, onLost) => {
      const { buildConsole } = await import("./consoleScene");
      return buildConsole(el, cartridges(c), {
        onLost,
        idle: c.idle,
        panel: () => {
          const p = card.current;
          if (!p) return { left: 0, bottom: 0 };
          return el.clientWidth >= 900 ? { left: p.offsetLeft + p.offsetWidth, bottom: 0 } : { left: 0, bottom: el.clientHeight - p.offsetTop };
        },
      });
    },
    (progress, built) => {
      const at = progress * SPAN;
      built.play(at);
      setNow(Math.min(games.length, Math.max(0, Math.round(at))));
    }
  );

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY - 60;
    smoothScrollTo(top + (i / SPAN) * (el.offsetHeight - innerHeight + 60), { duration: 900 });
  };

  if (mode === "flat") return null;

  const game = now > 0 ? games[now - 1] : null;
  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const built = scene.current;
    if (!built) return;
    built.look(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    const over = built.at(e.clientX, e.clientY);
    built.hover(typeof over === "number" ? over : null);
    e.currentTarget.style.cursor = over === null || (over === "tv" && !now) ? "default" : "pointer";
  };
  const tap = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    press.current = null;
    if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) return;
    const over = scene.current?.at(e.clientX, e.clientY);
    if (over === "tv") scene.current?.next();
    else if (typeof over === "number") goTo(over + 1);
  };
  const Icon = game?.second.icon === "download" ? Download : game?.second.icon === "open" ? ExternalLink : null;

  return (
    <section ref={section} className="cn" data-ready={ready} aria-label={c.stage} style={{ "--c": TONES[now] } as CSSProperties}>
      <div className="cn-stage">
        <div
          ref={host}
          className="cn-view"
          aria-hidden="true"
          onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={tap}
          onPointerMove={(e) => { if (e.pointerType === "mouse") point(e); }}
          onPointerLeave={() => { scene.current?.look(0, 0); scene.current?.hover(null); }}
        />
        <div className="cn-card" ref={card}>
          <div className="cn-words" key={now}>
            {game ? (
              <>
                <p className="cn-state">{game.status}</p>
                <h2 className="font-display">{game.name}</h2>
                <p>{game.line}</p>
                <div className="btn-group btn-group-2 cn-links">
                  <Link href={game.href} className="btn-tactile-primary"><span>{c.details}</span><ArrowRight size={14} aria-hidden="true" /></Link>
                  {Icon ? (
                    <a href={game.second.href} target="_blank" rel="noopener noreferrer" className="btn-tactile-secondary"><Icon size={14} aria-hidden="true" /><span>{game.second.label}</span></a>
                  ) : (
                    <Link href={game.second.href} className="btn-tactile-secondary"><span>{game.second.label}</span></Link>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="font-display">{c.title}</h2>
                <p>{c.start}</p>
                <a className="cn-skip" href="#written">{c.skip}</a>
              </>
            )}
          </div>
          <ul className="cn-pick" aria-label={c.choose}>
            {games.map((g, i) => (
              <li key={g.name}>
                <button type="button" onClick={() => goTo(i + 1)} aria-current={now === i + 1 || undefined} style={{ "--c": TONES[i + 1] } as CSSProperties}><i aria-hidden="true" />{g.name}</button>
              </li>
            ))}
          </ul>
          {game && <small aria-hidden="true">{c.tv}</small>}
        </div>
      </div>
    </section>
  );
}
