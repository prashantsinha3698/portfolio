/** Side of one pixel, in CSS pixels, and how long the wave takes to cover the page (and again to leave it). */
const CELL = 26;
const WAVE = 340;
const SPARKS = ["#efc24c", "#f5ab97", "#cbbbf2"];

let finish: (() => void) | undefined;

/**
 * Changes the theme under a wave of big pixels that starts at the button. The page is redrawn while it is fully covered,
 * so the change itself is never seen. People who ask for less motion get the change at once.
 */
export function pixelSwitch(from: Element, colour: string, change: () => void) {
  finish?.(); // a second click while the first wave is still running
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();

  const cols = (canvas.width = Math.ceil(innerWidth / CELL)), rows = (canvas.height = Math.ceil(innerHeight / CELL));
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:fixed;left:0;top:0;width:${cols * CELL}px;height:${rows * CELL}px;max-width:none;z-index:2147483000;pointer-events:none;image-rendering:pixelated`;
  const box = from.getBoundingClientRect(), ox = (box.x + box.width / 2) / CELL, oy = (box.y + box.height / 2) / CELL;
  const far = Math.hypot(Math.max(ox, cols - ox), Math.max(oy, rows - oy));
  // When each pixel flips, from 0 to 0.85: nearest to the button first, a little out of order.
  const turn = Array.from({ length: cols * rows }, (_, i) => (Math.hypot((i % cols) - ox, Math.floor(i / cols) - oy) / far) * 0.6 + Math.random() * 0.25);

  let frame = 0, start = 0, covered = false;
  const cover = () => { if (!covered) { covered = true; change(); } };
  finish = () => { cancelAnimationFrame(frame); cover(); canvas.remove(); finish = undefined; };

  const draw = (now: number) => {
    start ||= now;
    const t = Math.min(1, (now - start) / WAVE);
    ctx.clearRect(0, 0, cols, rows);
    for (let i = 0; i < turn.length; i++) {
      const age = t - turn[i];
      if (covered ? age > 0.15 : age < 0) continue;
      ctx.fillStyle = age >= 0 && age < 0.15 ? SPARKS[i % 3] : colour;
      ctx.fillRect(i % cols, Math.floor(i / cols), 1, 1);
    }
    if (t < 1) frame = requestAnimationFrame(draw);
    else if (covered) finish?.();
    else { cover(); start = 0; frame = requestAnimationFrame(draw); }
  };
  document.body.append(canvas);
  frame = requestAnimationFrame(draw);
}
