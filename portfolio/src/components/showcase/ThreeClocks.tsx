"use client";

import { useRef } from "react";
import { seeded } from "./random";
import { useScrollAnimation } from "./scroll";

/* A drawn example: four hours of invented prices, seen by three clocks. */
const MINUTES = 240;
const prices = (() => {
  // A dip, a climb, and a turn: the shape that shows all three clocks at work.
  const shape = [[0, 60], [70, 42], [120, 57], [185, 84], [205, 80], [239, 58]];
  const random = seeded(12);
  let wobble = 0;
  return Array.from({ length: MINUTES }, (_, i) => {
    const k = shape.findIndex(([minute]) => minute >= i) || 1;
    const [[m0, p0], [m1, p1]] = [shape[k - 1], shape[k]];
    wobble = wobble * 0.86 + (random() - 0.5) * 2.6;
    return p0 + ((i - m0) / (m1 - m0)) * (p1 - p0) + wobble;
  });
})();
const every = (n: number) => Array.from({ length: MINUTES / n }, (_, i) => prices.slice(i * n, i * n + n));
const candles = every(30).map((m) => ({ o: m[0], c: m[m.length - 1], h: Math.max(...m), l: Math.min(...m) }));
const ENTRY = 120; // the close of the fourth candle, the first clear one after the dip
const stops = (() => {
  let stop = prices[ENTRY - 1] - 9;
  return every(15).map((m, i) => {
    if (i * 15 < ENTRY) return null;
    const s = stop;
    stop = Math.max(stop, Math.max(...m) - 9);
    return s;
  });
})();
const EXIT = prices.findIndex((p, i) => i >= ENTRY && p <= (stops[Math.floor(i / 15)] ?? -Infinity));
const low = Math.min(...prices) - 2;
const high = Math.max(...prices) + 2;
const n = (v: number) => Math.round(v * 10) / 10;
const x = (minute: number) => n((minute / MINUTES) * 1000);
const y = (p: number) => n((1 - (p - low) / (high - low)) * 180 + 10);

const COPY = {
  en: {
    title: "Three clocks watch one position",
    lead: "A drawn example, with invented prices.",
    rows: [
      { name: "30 minutes", text: "Decides whether to get in, and only when a candle has finished. A half-drawn candle can still change its mind." },
      { name: "15 minutes", text: "Moves the stop up behind the price, by an amount that follows how much the market swings. It never moves down." },
      { name: "1 minute", text: "Checks the price against the stop, and gets out when they meet." },
    ],
    marks: ["in", "out"],
  },
  de: {
    title: "Drei Uhren bewachen eine Position",
    lead: "Ein gezeichnetes Beispiel mit erfundenen Kursen.",
    rows: [
      { name: "30 Minuten", text: "Entscheidet über den Einstieg, und zwar nur bei fertigen Kerzen. Eine halbe Kerze kann es sich noch anders überlegen." },
      { name: "15 Minuten", text: "Zieht den Stop hinter dem Kurs nach oben, mit einem Abstand, der den Schwankungen des Marktes folgt. Nach unten geht er nie." },
      { name: "1 Minute", text: "Vergleicht den Kurs mit dem Stop und steigt aus, wenn beide sich treffen." },
    ],
    marks: ["rein", "raus"],
  },
};

export default function ThreeClocks({ isDe }: { isDe: boolean }) {
  const t = COPY[isDe ? "de" : "en"];
  const ref = useRef<HTMLElement>(null);

  useScrollAnimation(ref, ({ gsap }, root) => {
    gsap.fromTo(
      root.querySelectorAll(".clock-plot"),
      { clipPath: "inset(-10% 100% -10% 0%)" },
      { clipPath: "inset(-10% 0% -10% 0%)", ease: "none", scrollTrigger: { trigger: root.querySelector(".clocks"), start: "top 70%", end: "bottom 98%", scrub: 0.3 } }
    );
  });

  const stopLine = stops
    .map((s, i) => (s === null || i * 15 > EXIT ? "" : `${stops[i - 1] === null ? "M" : "L"}${x(i * 15)} ${y(s)}H${x(Math.min(EXIT, i * 15 + 15))}`))
    .join("");
  const pricePath = prices.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p)}`).join("");

  const plots = [
    candles.map((c, i) => {
      const mid = x(i * 30 + 15);
      const up = c.c >= c.o;
      return (
        <g key={i} className={up ? "up" : "down"}>
          <path d={`M${mid} ${y(c.h)}V${y(c.l)}`} />
          <rect x={mid - 34} y={y(Math.max(c.o, c.c))} width={68} height={Math.max(3, n(Math.abs(y(c.o) - y(c.c))))} />
        </g>
      );
    }),
    <g key="stop">
      <path className="price" d={pricePath} />
      <path className="stop" d={stopLine} />
    </g>,
    prices.map((_, i) => <path key={i} className={i === EXIT ? "tick hit" : i > ENTRY && i < EXIT ? "tick watch" : "tick"} d={`M${x(i)} ${i === EXIT ? 30 : 80}V${i === EXIT ? 190 : 130}`} />),
  ];

  return (
    <section ref={ref} className="show-section">
      <h2>{t.title}</h2>
      <p className="show-lead">{t.lead}</p>
      <ol className="clocks">
        {t.rows.map((row, i) => (
          <li key={row.name}>
            <div>
              <h3>{row.name}</h3>
              <p>{row.text}</p>
            </div>
            <div className="clock-plot" aria-hidden="true">
              <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
                {plots[i]}
              </svg>
              {i === 0 && (
                <span className="clock-mark is-in" style={{ left: `${(ENTRY / MINUTES) * 100}%`, top: `${y(prices[ENTRY - 1]) / 2}%` }}>
                  {t.marks[0]}
                </span>
              )}
              {i === 2 && (
                <span className="clock-mark" style={{ left: `${(EXIT / MINUTES) * 100}%`, top: "8%" }}>
                  {t.marks[1]}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
