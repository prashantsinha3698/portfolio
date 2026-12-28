"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Drawing, VoxelScene } from "./voxelScene";
import { usePinnedScene } from "./usePinnedScene";
import "./about.css";

const box = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => { c.fillStyle = color; c.fillRect(x, y, w, h); };

/** Letters made of whole dots: a font would come out blurred at this size. */
const GLYPHS: Record<string, string[]> = {
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  "1": [".##..", "###..", ".##..", ".##..", ".##..", ".##..", "#####"],
  "2": ["####.", "...##", "...##", ".###.", "##...", "##...", "#####"],
};
const type = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) => {
  [...text].forEach((ch, n) => GLYPHS[ch].forEach((row, j) => [...row].forEach((dot, i) => { if (dot === "#") box(c, color, x + (n * 6 + i) * size, y + j * size, size, size); })));
};

/** The pictures the cubes make: the portrait, a shipping label, a microchip and ScoreDeck's score. */
const DRAWINGS: Drawing[] = [
  async (c, n) => {
    const img = new window.Image();
    img.src = "/avatar.svg";
    await img.decode();
    c.drawImage(img, 0, 0, n, n);
  },
  // The label of an order that left Salesforce for the factory.
  (c) => {
    box(c, "#17151a", 4, 6, 40, 36);
    box(c, "#fbf3df", 5, 7, 38, 34);
    box(c, "#c0391e", 5, 7, 38, 10);
    type(c, "XML", 15, 9, 1, "#fbf3df");
    [2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 3, 1].reduce((x, w, i) => { if (x < 40) box(c, "#17151a", x, 20, w, 13); return x + w + (i % 3 ? 1 : 2); }, 8);
    box(c, "#2e6b5b", 8, 36, 15, 3);
    box(c, "#ecb937", 26, 36, 9, 3);
  },
  // A microchip on its board.
  (c) => {
    box(c, "#17151a", 6, 6, 36, 36);
    box(c, "#2e6b5b", 7, 7, 34, 34);
    for (let i = 0; i < 6; i++) {
      const p = 12 + i * 4.4;
      box(c, "#ecb937", p, 2, 2, 9); box(c, "#ecb937", p, 37, 2, 9);
      box(c, "#ecb937", 2, p, 9, 2); box(c, "#ecb937", 37, p, 9, 2);
    }
    box(c, "#17151a", 12, 12, 24, 24);
    box(c, "#3b3742", 14, 14, 20, 20);
    box(c, "#c0391e", 16, 16, 4, 4);
    // One period of a sine wave.
    for (let x = 0; x < 16; x++) box(c, "#8dffbf", 16 + x, Math.round(26 - Math.sin((x / 15) * Math.PI * 2) * 4), 1, 2);
  },
  // ScoreDeck: two flaps, two to one.
  (c) => {
    box(c, "#17151a", 3, 9, 42, 30);
    box(c, "#5a3fc4", 4, 10, 40, 28);
    for (const [x, t] of [[7, "2"], [26, "1"]] as const) {
      box(c, "#17151a", x, 14, 15, 20);
      box(c, "#fffdf8", x + 1, 15, 13, 18);
      box(c, "#cfc6b4", x + 1, 24, 13, 1);
      type(c, t, x + 2, 17, 2, "#17151a");
    }
    box(c, "#ecb937", 23, 20, 2, 2);
    box(c, "#ecb937", 23, 26, 2, 2);
    box(c, "#c0391e", 14, 41, 20, 2);
  },
];

export default function Portrait({ title, steps, isDe }: { title: string; steps: string[]; isDe: boolean }) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(0);

  const { mode, ready, scene } = usePinnedScene<VoxelScene>(
    root,
    host,
    async (el, onLost) => {
      const { buildVoxels } = await import("./voxelScene");
      const built = await buildVoxels(el, DRAWINGS, {
      onLost,
      panel: () => {
        const p = words.current;
        if (!p) return { left: 0, bottom: 0 };
        return el.clientWidth >= 900 ? { left: p.offsetLeft + p.offsetWidth, bottom: 0 } : { left: 0, bottom: el.clientHeight - p.offsetTop };
      },
      });
      setCount(built.count);
      return built;
    },
    (progress, built) => {
      const x = progress * (steps.length - 1);
      const i = Math.floor(x);
      const k = Math.min(1, Math.max(0, (x - i - 0.3) / 0.45)); // a picture stands still for a while
      built.show(i + k);
      setStep(Math.min(steps.length - 1, Math.round(x + 0.02)));
    }
  );

  return (
    <section ref={root} className="vx" data-mode={mode} data-ready={ready} aria-labelledby="who">
      <div className="vx-stage">
        {mode === "flat" ? (
          <Image className="vx-still" src="/avatar.svg" alt="" width={360} height={360} unoptimized />
        ) : (
          <div
            ref={host}
            className="vx-view"
            aria-hidden="true"
            onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY }; }}
            onPointerUp={(e) => { const p = press.current; press.current = null; if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 9) scene.current?.burst(); }}
            onPointerMove={(e) => { if (e.pointerType === "mouse") scene.current?.point(e.clientX, e.clientY); }}
            onPointerLeave={() => scene.current?.leave()}
          />
        )}
        <div className="vx-words" ref={words}>
          <h2 id="who" className="font-display">{title}</h2>
          <div className="vx-steps">
            {steps.map((s, i) => <p key={s} data-on={mode === "flat" || i === step}>{s}</p>)}
          </div>
          {mode !== "flat" && (
            <small aria-hidden="true">
              {count > 0 && (isDe ? `${count.toLocaleString("de-DE")} Würfel. ` : `${count.toLocaleString("en-GB")} cubes. `)}
              <span className="vx-mouse">{isDe ? "Fahren Sie mit der Maus hinein, oder klicken Sie darauf." : "Put your pointer in them, or click them."}</span>
              <span className="vx-touch">{isDe ? "Tippen Sie darauf." : "Tap them."}</span>
            </small>
          )}
        </div>
      </div>
    </section>
  );
}
