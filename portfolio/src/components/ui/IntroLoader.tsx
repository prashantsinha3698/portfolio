"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Intro screen: the name rises letter by letter over a small spinning dotted globe (the
 * hero globe's little sibling), a 000→100 counter runs, then the globe zooms past and a
 * two-layer curtain (page colour, then accent) lifts to reveal the page.
 *
 * Server-rendered so it covers the first paint. The layout's inline head script adds
 * html.psl-on only for the first visit in a browser session, with motion allowed and
 * JavaScript running; without that class the CSS keeps this hidden. When the curtain
 * starts lifting it fires the reveal signal the rest of the site listens for.
 * Cost: CSS animations plus one small canvas drawn for about two seconds.
 */

const MIN_MS = 1300; // from navigation start: long enough for the name to land
const MAX_MS = 2600; // never hold a visitor longer than this, even if an asset hangs
const REVEAL_AT_MS = 380; // into the exit: page entrance animations start as the curtain lifts
const EXIT_MS = 1300;
const DOTS = 280;

const NAME = ["PRASHANT", "SINHA"];

type Props = {
  eyebrow: string; // shown as "00 // <eyebrow>"
  role: string;
  host: string;
};

export default function IntroLoader({ eyebrow, role, host }: Props) {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reveal = () => {
      html.classList.add("page-reveal-active");
      window.dispatchEvent(new CustomEvent("page_reveal_start"));
    };

    if (!html.classList.contains("psl-on")) {
      setGone(true);
      reveal();
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    let raf = 0;
    let loaded = document.readyState === "complete";
    const onLoad = () => {
      loaded = true;
    };
    if (!loaded) window.addEventListener("load", onLoad, { once: true });

    // Globe: points on a Fibonacci sphere, drawn as small squares (a nod to the pixel art).
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    const styles = rootRef.current ? getComputedStyle(rootRef.current) : null;
    const ink = styles?.getPropertyValue("--psl-ink").trim() || "#f0eeea";
    const accent = styles?.getPropertyValue("--psl-accent").trim() || "#ff5e3d";
    const pts: [number, number, number][] = [];
    for (let i = 0; i < DOTS; i++) {
      const y = 1 - (i / (DOTS - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * Math.PI * (3 - Math.sqrt(5));
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = canvas ? canvas.clientWidth : 0;
    if (canvas) {
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    const cosT = Math.cos(0.38);
    const sinT = Math.sin(0.38);

    let shown = 0;
    let angle = 0;
    let last = performance.now();
    let finished = false;
    let exitStart = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      exitStart = performance.now();
      try {
        sessionStorage.setItem("ps_intro_seen", "true");
      } catch {}
      setLeaving(true);
      timers.push(setTimeout(reveal, REVEAL_AT_MS));
      timers.push(
        setTimeout(() => {
          html.classList.remove("psl-on");
          setGone(true);
        }, EXIT_MS),
      );
    };

    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;

      // Progress creeps toward 90% while loading, then runs to 100 once loaded and past the minimum.
      if (!finished) {
        const done = (loaded && now >= MIN_MS) || now >= MAX_MS;
        const target = done ? 1 : 0.9 * (1 - Math.exp(-now / 650));
        shown += (target - shown) * Math.min(1, dt / 90);
        if (done && shown > 0.995) shown = 1;
        if (countRef.current) countRef.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;
        if (shown === 1) finish();
      }

      if (ctx && canvas && size) {
        // Spins up as it zooms past on the way out.
        const boost = finished ? 1 + ((now - exitStart) / 160) ** 2 : 1;
        angle += dt * 0.00055 * boost;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const R = (size / 2 - 3) * dpr;
        const c = (size / 2) * dpr;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < DOTS; i++) {
          const [x, y, z] = pts[i];
          const x1 = x * cosA + z * sinA;
          const z1 = -x * sinA + z * cosA;
          const y2 = y * cosT - z1 * sinT;
          const z2 = y * sinT + z1 * cosT;
          const depth = (z2 + 1) / 2; // 0 back … 1 front
          const s = (0.7 + depth * 1.5) * dpr;
          ctx.globalAlpha = 0.12 + depth * 0.78;
          ctx.fillStyle = i % 9 === 0 ? accent : ink;
          ctx.fillRect(c + x1 * R - s / 2, c - y2 * R - s / 2, s, s);
        }
      }

      if (!finished || now - exitStart < EXIT_MS) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // Backstop: animation frames don't run in a background tab, so the cap can't rely on them.
    timers.push(setTimeout(finish, Math.max(0, MAX_MS + 300 - performance.now())));

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (gone) return null;

  let n = 0;
  return (
    <div ref={rootRef} id="ps-loader" className={`psl${leaving ? " psl-leave" : ""}`} aria-hidden="true">
      <div className="psl-wipe" />
      <div className="psl-panel">
        <div className="psl-edge">
          <span className="psl-eyebrow">
            <i />
            00 {"//"} {eyebrow}
          </span>
          <span className="psl-status">
            <i />
            online
          </span>
        </div>

        <div className="psl-center">
          <canvas ref={canvasRef} className="psl-globe" />
          <div className="psl-name">
            {NAME.map((word, w) => (
              <span key={word} className="psl-word">
                {[...word].map((ch, j) => (
                  <span key={j} className="psl-l">
                    <span style={{ "--i": n++ } as CSSProperties}>{ch}</span>
                  </span>
                ))}
                {w === NAME.length - 1 && (
                  <span className="psl-l">
                    <span className="psl-dot" style={{ "--i": n++ } as CSSProperties}>
                      .
                    </span>
                  </span>
                )}
              </span>
            ))}
          </div>
          <div className="psl-meta">
            <span>{role}</span>
            <span className="psl-track">
              <i ref={barRef} />
            </span>
            <span ref={countRef} className="psl-count">
              000
            </span>
          </div>
        </div>

        <div className="psl-edge">
          <span>{host}</span>
          <span>Raipur, IN · IST</span>
        </div>
      </div>
    </div>
  );
}
