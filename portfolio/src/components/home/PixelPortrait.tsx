"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

/** How many dots wide the picture is on its way to being sharp. */
const STEPS = [5, 7, 9, 12, 16, 21, 28, 38, 56];

/** The portrait, first in a handful of big squares and then sharper with every bit you scroll. */
export default function PixelPortrait({ alt }: { alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const picture = useRef<HTMLImageElement | null>(null);
  const shown = useRef(-1);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: canvas, offset: ["start 0.95", "end 0.72"] });

  const draw = (progress: number) => {
    const el = canvas.current, img = picture.current;
    if (!el || !img) return;
    const step = still ? STEPS.length : Math.min(STEPS.length, Math.floor(progress * (STEPS.length + 0.4)));
    if (step === shown.current) return;
    shown.current = step;
    const c = el.getContext("2d")!;
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, el.width, el.height);
    const n = STEPS[step];
    if (!n) return void c.drawImage(img, 0, 0, el.width, el.height);
    const tiny = document.createElement("canvas");
    tiny.width = tiny.height = n;
    tiny.getContext("2d")!.drawImage(img, 0, 0, n, n);
    c.drawImage(tiny, 0, 0, el.width, el.height);
  };

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => { picture.current = img; shown.current = -1; draw(scrollYProgress.get()); };
    img.src = "/avatar.svg";
    // Drawn again only when the reader changes what they want to see moving.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);
  useMotionValueEvent(scrollYProgress, "change", draw);

  return <canvas ref={canvas} className="ha-face" width={560} height={560} role="img" aria-label={alt} />;
}
