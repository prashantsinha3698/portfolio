"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersStill } from "@/components/showcase/scroll";
import "./about.css";

const copy = {
  en: {
    turn: "Turn the badge over",
    role: "Software developer",
    place: "Raipur, India",
    hint: "Pull it, or click to turn it over",
    back: "If found, please return to Raipur.",
    facts: ["Three years at Tata Consultancy Services", "Degree in electronics and telecommunication", "Makes ScoreDeck, a free Mac app, and builds OnyxFlow and Quantfolio"],
  },
  de: {
    turn: "Ausweis umdrehen",
    role: "Softwareentwickler",
    place: "Raipur, Indien",
    hint: "Ziehen, oder klicken zum Umdrehen",
    back: "Gefunden? Bitte zurück nach Raipur.",
    facts: ["Drei Jahre bei Tata Consultancy Services", "Studium der Elektronik und Telekommunikation", "Macht ScoreDeck, eine kostenlose Mac-App, und baut OnyxFlow und Quantfolio"],
  },
};

const LINKS = 9;
const ARM = 150; // from the clip to the middle of the card

/** An ID badge on a strap. The strap is a chain of points that only know how far apart they may be. */
export default function IdBadge({ isDe }: { isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const strap = useRef<SVGSVGElement>(null);
  const [turned, setTurned] = useState(false);
  const dragged = useRef(false);

  useEffect(() => {
    const el = root.current!;
    const badge = card.current!;
    const paths = strap.current!.querySelectorAll("path");
    const still = prefersStill();
    let long = 0; // of one link
    let mid = 0;
    let points: { x: number; y: number; px: number; py: number }[] = [];
    let hand: { x: number; y: number } | null = null;
    let grip = { x: 0, y: 0, sx: 0, sy: 0 };
    let frame = 0;
    let calm = 0;

    const paint = () => {
      const clip = points[LINKS];
      const end = points[LINKS + 1];
      const angle = Math.atan2(end.x - clip.x, end.y - clip.y);
      badge.style.transform = `translate(${clip.x - badge.offsetWidth / 2}px, ${clip.y}px) rotate(${-angle}rad)`;
      let d = `M${points[0].x} ${points[0].y}`;
      for (let i = 1; i < LINKS; i++) d += `Q${points[i].x} ${points[i].y} ${(points[i].x + points[i + 1].x) / 2} ${(points[i].y + points[i + 1].y) / 2}`;
      d += `L${clip.x} ${clip.y}`;
      paths.forEach((p) => p.setAttribute("d", d));
    };

    const step = () => {
      let moved = 0;
      points.forEach((p, i) => {
        if (!i) return;
        const vx = (p.x - p.px) * 0.988;
        const vy = (p.y - p.py) * 0.988;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + 0.62;
      });
      for (let n = 0; n < 26; n++) {
        if (hand) Object.assign(points[LINKS + 1], hand);
        for (let i = 0; i <= LINKS; i++) {
          const a = points[i];
          const b = points[i + 1];
          const want = i === LINKS ? ARM : long;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 0.01;
          const pull = (len - want) / len / 2;
          const fixed = i === 0;
          a.x += fixed ? 0 : dx * pull;
          a.y += fixed ? 0 : dy * pull;
          b.x -= dx * pull * (fixed ? 2 : 1);
          b.y -= dy * pull * (fixed ? 2 : 1);
        }
      }
      points.forEach((p) => { moved = Math.max(moved, Math.abs(p.x - p.px) + Math.abs(p.y - p.py)); });
      return moved;
    };

    const tick = () => {
      calm = step() < 0.03 && !hand ? calm + 1 : 0;
      paint();
      frame = calm > 40 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { calm = 0; if (!frame && !still) frame = requestAnimationFrame(tick); };

    const lay = (swing: number) => {
      mid = el.clientWidth / 2;
      long = Math.max(40, el.clientHeight - badge.offsetHeight - 34) / LINKS;
      points = Array.from({ length: LINKS + 2 }, (_, i) => {
        const down = i > LINKS ? LINKS * long + ARM : i * long;
        const x = mid + Math.sin(swing) * down;
        const y = Math.cos(swing) * down;
        return { x, y, px: x, py: y };
      });
      paint();
      wake();
    };
    lay(still ? 0 : 0.42);

    const place = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      dragged.current = false;
      if (still || e.button) return;
      const p = place(e);
      const end = points[LINKS + 1];
      grip = { x: end.x - p.x, y: end.y - p.y, sx: p.x, sy: p.y };
      badge.setPointerCapture(e.pointerId);
      badge.dataset.held = "true";
      wake();
    };
    const move = (e: PointerEvent) => {
      if (badge.dataset.held !== "true") return;
      const p = place(e);
      if (!dragged.current && Math.hypot(p.x - grip.sx, p.y - grip.sy) < 6) return;
      dragged.current = true;
      hand = { x: p.x + grip.x, y: p.y + grip.y };
      wake();
    };
    const up = () => { hand = null; badge.dataset.held = "false"; wake(); };
    let last = scrollY;
    const onScroll = () => {
      const by = Math.max(-40, Math.min(40, scrollY - last));
      last = scrollY;
      if (still || Math.abs(by) < 2 || el.getBoundingClientRect().bottom < 0) return;
      points[LINKS + 1].px -= by * 0.045;
      wake();
    };
    const size = new ResizeObserver(() => { if (Math.abs(el.clientWidth / 2 - mid) > 1) lay(0); });
    size.observe(el);
    badge.addEventListener("pointerdown", down);
    badge.addEventListener("pointermove", move);
    badge.addEventListener("pointerup", up);
    badge.addEventListener("pointercancel", up);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      badge.removeEventListener("pointerdown", down);
      badge.removeEventListener("pointermove", move);
      badge.removeEventListener("pointerup", up);
      badge.removeEventListener("pointercancel", up);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="bd" ref={root}>
      <svg ref={strap} className="bd-strap" aria-hidden="true"><path /><path /><path /></svg>
      <button ref={card} type="button" className="bd-card" aria-pressed={turned} aria-label={c.turn} onClick={() => { if (!dragged.current) setTurned(!turned); }}>
        <span className="bd-clip" aria-hidden="true" />
        <span className="bd-inner">
          <span className="bd-face" aria-hidden={turned}>
            <Image src="/avatar.svg" alt="" width={220} height={220} unoptimized priority />
            <b className="font-display">Prashant Sinha</b>
            <span>{c.role}</span>
            <small>{c.place}</small>
          </span>
          <span className="bd-face bd-back" aria-hidden={!turned}>
            <b className="font-display">{c.back}</b>
            {c.facts.map((f) => <span key={f}>{f}</span>)}
          </span>
        </span>
      </button>
      <p className="bd-hint" aria-hidden="true">{c.hint}</p>
    </div>
  );
}
