"use client";

import { useEffect, useRef } from "react";

/**
 * The home page's dotted globe as one still drawing, for computers without a graphics card.
 * Same dots, colours and place beside the profile card as SubtleScrollCanvas, but nothing moves,
 * so it costs a few milliseconds instead of every frame. It scrolls away with the first screen.
 */

const DARK = ["#FF3D00", "#00E599", "#FF7A00", "#10B981", "#FF5722", "#FFA000"];
const LIGHT = ["#C0391E", "#15803D", "#D45D00", "#1E705A", "#B9381E", "#C96F00"];
const DOTS = 1200;
const RADIUS = 2.4;
const CAMERA = 5.5; // from the camera to the globe's centre, as in the 3D scene

function draw(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  const colours = dark ? DARK : LIGHT;
  const width = canvas.clientWidth;
  const height = window.innerHeight;

  const focal = height / 2 / Math.tan(Math.PI / 6);
  const unit = focal / CAMERA;
  let cx = width / 2 + 2.5 * unit;
  let cy = height / 2;
  const card = document.getElementById("hero-profile-card") || document.querySelector<HTMLElement>(".pixel-avatar-artifact") || document.getElementById("hero-avatar-frame");
  if (card) {
    // Where the card rests in the page, whatever its slide-in or tilt is doing.
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = card; n; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    cx = x + 0.2 * RADIUS * unit;
    cy = y + card.offsetHeight / 2;
  }

  // On phones the card, and so the globe, reaches below the first screen: make room for all of it.
  const tall = Math.ceil(Math.max(height, cy + 1.2 * RADIUS * unit));
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.style.height = `${tall}px`;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(tall * dpr);
  ctx.scale(dpr, dpr);

  // The soft light behind the globe and the name.
  const glow = (x: number, y: number, r: number, colour: string) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, `${colour}${dark ? "26" : "1c"}`);
    light.addColorStop(0.5, `${colour}${dark ? "0e" : "0a"}`);
    light.addColorStop(1, `${colour}00`);
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  glow(cx, cy, height * 0.45, colours[0]);
  glow(width * 0.28, height * 0.4, height * 0.4, colours[1]);

  for (let i = 0; i < DOTS; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / DOTS);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const depth = CAMERA - Math.cos(phi) * RADIUS;
    const scale = focal / depth;
    ctx.globalAlpha = Math.min(1, (dark ? 2.6 : 2.4) / depth);
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.arc(cx + Math.sin(phi) * Math.cos(theta) * RADIUS * scale, cy - Math.sin(phi) * Math.sin(theta) * RADIUS * scale, Math.max(0.8, 0.009 * scale), 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function StillGlobe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => draw(canvas);
    paint();
    // The card changes height once the fonts arrive.
    document.fonts?.ready.then(paint);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", paint, { passive: true });
    return () => {
      theme.disconnect();
      window.removeEventListener("resize", paint);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100vh", zIndex: 0, pointerEvents: "none" }} />;
}
