"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Plug, PlugZap } from "lucide-react";
import { startedReplay, type Candle, type LogKey, type LogLine, type Replay } from "./replay";
import { prefersStill } from "./scroll";

const COPY = {
  en: {
    note: "Simulation. Invented prices and a simple demo rule, running in your browser. Not OnyxFlow's dashboard or its strategies.",
    picture: "A chart of invented candles. A yellow line, the stop, follows the price up while a position is open.",
    pull: "Pull the plug",
    start: "Start it again",
    pause: "Pause",
    play: "Play",
    running: "Engine running",
    stopped: "Engine off. The market keeps moving.",
    log: "What the engine does",
    legend: ["Finished candle", "Still open, so ignored", "Missed while off", "Stop"],
    lines: {
      closed: "Candle closed. No signal.",
      hold: "Candle closed. The position stays open.",
      entry: "Signal. Sending {id}.",
      filled: "{id} filled at {price}.",
      stop: "Stop raised to {price}.",
      exit: "Stop reached. {id} closes the position.",
      off: "Power cut. Nothing is running.",
      start: "Starting. Comparing saved orders with the exchange.",
      match: "{id} is on both sides. Nothing is sent twice.",
      none: "No open order on either side. Carrying on.",
      late: "The price passed the stop while the engine was off.",
    } satisfies Record<LogKey, string>,
  },
  de: {
    note: "Simulation. Erfundene Kurse und eine einfache Beispielregel, direkt in deinem Browser. Nicht das Dashboard von OnyxFlow und nicht seine Strategien.",
    picture: "Ein Diagramm mit erfundenen Kerzen. Eine gelbe Linie, der Stop, folgt dem Kurs nach oben, solange eine Position offen ist.",
    pull: "Stecker ziehen",
    start: "Wieder starten",
    pause: "Pause",
    play: "Weiter",
    running: "Engine läuft",
    stopped: "Engine aus. Der Markt läuft weiter.",
    log: "Was die Engine tut",
    legend: ["Fertige Kerze", "Noch offen, zählt nicht", "Verpasst, Engine war aus", "Stop"],
    lines: {
      closed: "Kerze geschlossen. Kein Signal.",
      hold: "Kerze geschlossen. Die Position bleibt offen.",
      entry: "Signal. {id} wird gesendet.",
      filled: "{id} ausgeführt zu {price}.",
      stop: "Stop angehoben auf {price}.",
      exit: "Stop erreicht. {id} schließt die Position.",
      off: "Strom weg. Nichts läuft mehr.",
      start: "Start. Gespeicherte Orders werden mit der Börse verglichen.",
      match: "{id} steht auf beiden Seiten. Nichts wird doppelt gesendet.",
      none: "Auf keiner Seite eine offene Order. Weiter geht es.",
      late: "Der Kurs lief am Stop vorbei, während die Engine aus war.",
    } satisfies Record<LogKey, string>,
  },
};

const UP = "#F5F0E8";
const DOWN = "#FF5E3D";
const STOP = "#F2C230";
const DIM = "#8D8678";

function draw(canvas: HTMLCanvasElement, sim: Replay, view: { low: number; high: number }, mono: string) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(window.devicePixelRatio, 2);
  if (canvas.width !== Math.round(w * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const g = canvas.getContext("2d")!;
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);

  const shown = Math.min(sim.candles.length, w < 480 ? 16 : 26);
  const candles = sim.candles.slice(-shown);
  const stops = candles.flatMap((c) => c.stops).filter((s): s is number => s !== null);
  const low = Math.min(...candles.map((c) => c.l), ...stops);
  const high = Math.max(...candles.map((c) => c.h));
  // The scale glides, so a new high does not make the whole chart jump.
  view.low = view.low ? view.low + (low - view.low) * 0.12 : low;
  view.high = view.high ? view.high + (high - view.high) * 0.12 : high;
  const top = 34;
  const y = (p: number) => top + (1 - (p - view.low) / (view.high - view.low || 1)) * (h - top - 30);
  const step = (w - 16) / (shown + 0.6);
  const x = (i: number) => 8 + step * (i + 0.5);
  const body = Math.max(4, step * 0.58);

  g.lineWidth = 1.5;
  candles.forEach((c: Candle, i) => {
    const open = i === candles.length - 1;
    const color = c.missed ? DIM : c.c >= c.o ? UP : DOWN;
    g.strokeStyle = g.fillStyle = color;
    g.setLineDash(c.missed ? [3, 3] : []);
    g.beginPath();
    g.moveTo(x(i), y(c.h));
    g.lineTo(x(i), y(c.l));
    g.stroke();
    const t = y(Math.max(c.o, c.c));
    const b = Math.max(2, y(Math.min(c.o, c.c)) - t);
    if (open || c.missed) {
      g.fillStyle = "#17151A";
      g.fillRect(x(i) - body / 2, t, body, b);
      g.strokeRect(x(i) - body / 2, t, body, b);
    } else g.fillRect(x(i) - body / 2, t, body, b);
  });

  g.setLineDash([]);
  g.strokeStyle = STOP;
  g.lineWidth = 2.5;
  g.beginPath();
  let drawing = false;
  candles.forEach((c, i) =>
    c.stops.forEach((s, half) => {
      if (s === null) return void (drawing = false);
      const from = x(i) - step / 2 + (half * step) / 2;
      if (drawing) g.lineTo(from, y(s));
      else g.moveTo(from, y(s));
      g.lineTo(from + step / 2, y(s));
      drawing = true;
    })
  );
  g.stroke();

  g.font = `600 12px ${mono}`;
  g.textBaseline = "middle";
  candles.forEach((c, i) => {
    if (!c.mark) return;
    const entry = c.mark.kind === "in";
    const width = g.measureText(c.mark.id).width + 12;
    const left = Math.min(Math.max(4, x(i) - width / 2), w - width - 4);
    const at = entry ? Math.max(2, y(c.h) - 28) : Math.min(h - 22, y(c.l) + 8);
    g.fillStyle = entry ? STOP : UP;
    g.fillRect(left, at, width, 20);
    g.fillStyle = "#17151A";
    g.fillText(c.mark.id, left + 6, at + 10.5);
  });
}

/** Something to break: a toy engine that has to find its open order again after a power cut. */
export default function OnyxReplay({ isDe }: { isDe: boolean }) {
  const t = COPY[isDe ? "de" : "en"];
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Replay | null>(null);
  const [lines, setLines] = useState<LogLine[]>([]);
  const [on, setOn] = useState(true);
  const [playing, setPlaying] = useState(false);
  const repaint = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current!;
    const replay = (sim.current ??= startedReplay());
    const view = { low: 0, high: 0 };
    const mono = getComputedStyle(el).fontFamily;
    repaint.current = () => draw(el, replay, view, mono);
    repaint.current();
    setLines(replay.log);
    // For people who ask for less motion it waits for Play.
    setPlaying(!prefersStill());
    const resized = new ResizeObserver(() => repaint.current());
    resized.observe(el);
    return () => resized.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const replay = sim.current!;
    let frame = 0;
    let last = 0;
    let seen = replay.log[0]?.n;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 65) return;
      last = now;
      replay.step();
      repaint.current();
      if (replay.log[0]?.n !== seen) {
        seen = replay.log[0]?.n;
        setLines(replay.log);
      }
    };
    // Off screen, or in a tab nobody looks at, it costs nothing.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(canvas.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  const toggle = () => {
    const replay = sim.current!;
    if (replay.on) replay.pullPlug();
    else replay.restart();
    setOn(replay.on);
    setLines(replay.log);
    repaint.current();
  };

  return (
    <div className="replay" data-on={on}>
      <div className="replay-bar">
        <span role="status" className="replay-state">
          {on ? t.running : t.stopped}
        </span>
        <div>
          <button type="button" className="replay-plug" onClick={toggle}>
            {on ? <PlugZap size={16} aria-hidden="true" /> : <Plug size={16} aria-hidden="true" />}
            {on ? t.pull : t.start}
          </button>
          <button type="button" className="replay-pause" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {playing ? t.pause : t.play}
          </button>
        </div>
      </div>
      <div className="replay-body">
        <div className="replay-chart">
          <canvas ref={canvas} role="img" aria-label={t.picture} />
          <ul className="replay-legend">
            {t.legend.map((name, i) => (
              <li key={name} data-kind={["done", "open", "missed", "stop"][i]}>
                {name}
              </li>
            ))}
          </ul>
        </div>
        <div className="replay-log">
          <h2>{t.log}</h2>
          <ol tabIndex={0} aria-label={t.log}>
            {lines.map((l) => (
              <li key={l.n} data-key={l.key}>
                {t.lines[l.key].replace("{id}", l.id ?? "").replace("{price}", l.price?.toFixed(2).replace(".", isDe ? "," : ".") ?? "")}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="replay-note">{t.note}</p>
    </div>
  );
}
