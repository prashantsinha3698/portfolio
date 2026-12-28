import { seeded } from "./random";

/**
 * A small stand-in for a trading engine, for the simulation on the OnyxFlow page.
 * Prices are invented and the rule is a textbook one. It shows how a restart is handled, not a strategy.
 */

export interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
  /** Part of it happened while the engine was off. */
  missed: boolean;
  /** The stop at each half of the candle, if a position was open. */
  stops: [number | null, number | null];
  mark?: { kind: "in" | "out"; id: string; price: number };
}

export type LogKey = "closed" | "hold" | "entry" | "filled" | "stop" | "exit" | "off" | "start" | "match" | "none" | "late";
export interface LogLine {
  n: number;
  key: LogKey;
  id?: string;
  price?: number;
}

export const MINUTES = 30;
const VISIBLE = 26;

export class Replay {
  candles: Candle[] = [];
  position: { id: string; stop: number } | null = null;
  on = true;
  log: LogLine[] = [];
  private minute = 0;
  private price = 142;
  private drift = 0.0005;
  private orders = 0;
  private lines = 0;
  private missedStop = false;

  constructor(private random: () => number) {
    this.open();
  }

  get current() {
    return this.candles[this.candles.length - 1];
  }

  private open() {
    const p = this.price;
    this.candles.push({ o: p, h: p, l: p, c: p, missed: !this.on, stops: [null, null] });
    if (this.candles.length > VISIBLE) this.candles.shift();
  }

  private say(key: LogKey, id?: string, price?: number) {
    this.log = [{ n: ++this.lines, key, id, price }, ...this.log].slice(0, 40);
  }

  private get range() {
    const done = this.candles.slice(-9, -1);
    return done.length ? done.reduce((s, c) => s + c.h - c.l, 0) / done.length : this.price * 0.006;
  }

  /** One minute of market, and of engine if it is running. */
  step() {
    const noise = this.random() + this.random() + this.random() - 1.5;
    if (this.random() < 0.012) this.drift = (this.random() - 0.46) * 0.0011;
    this.price *= 1 + this.drift + noise * 0.0021;
    this.minute++;
    const c = this.current;
    c.c = this.price;
    c.h = Math.max(c.h, this.price);
    c.l = Math.min(c.l, this.price);
    if (!this.on) c.missed = true;

    if (this.on && this.position) this.guard(c);
    if (this.position && this.on) c.stops[this.minute % MINUTES < MINUTES / 2 && this.minute % MINUTES !== 0 ? 0 : 1] = this.position.stop;

    if (this.minute % MINUTES === 0) {
      if (this.on) this.closeCandle(c);
      this.open();
    }
  }

  /** Every minute: has the price reached the stop? Every 15: can the stop move up? */
  private guard(c: Candle) {
    const pos = this.position!;
    if (this.price <= pos.stop) {
      if (this.missedStop) this.say("late");
      const id = pos.id.replace("ORD", "CLS");
      this.say("exit", id);
      c.mark = { kind: "out", id, price: this.price };
      this.position = null;
    } else if (this.minute % (MINUTES / 2) === 0) {
      const next = c.h - this.range * 1.5;
      if (next > pos.stop + this.range * 0.12) {
        pos.stop = next;
        this.say("stop", undefined, next);
      }
    }
    this.missedStop = false;
  }

  /** Only finished candles count. This one crosses its own average, or it does not. */
  private closeCandle(c: Candle) {
    if (this.position) return this.say("hold");
    const done = this.candles.slice(-7, -1);
    const mean = done.reduce((s, x) => s + x.c, 0) / (done.length || 1);
    const before = done[done.length - 1];
    if (done.length < 4 || !before || c.c <= mean || before.c > mean || c.missed) return this.say("closed");
    const id = `ORD_${String(++this.orders).padStart(4, "0")}`;
    this.say("entry", id);
    this.say("filled", id, this.price);
    this.position = { id, stop: this.price - this.range * 1.7 };
    c.mark = { kind: "in", id, price: this.price };
  }

  pullPlug() {
    this.on = false;
    this.current.missed = true;
    this.say("off");
  }

  restart() {
    this.on = true;
    this.say("start");
    if (this.position) {
      this.say("match", this.position.id);
      this.missedStop = this.price <= this.position.stop;
    } else this.say("none");
  }
}

/** A run that has just opened a position, so there is something to lose track of when the plug is pulled. */
export function startedReplay() {
  for (let seed = 1; ; seed++) {
    const replay = new Replay(seeded(seed));
    for (let i = 0; i < MINUTES * 24 + 11; i++) replay.step();
    const age = [...replay.candles].reverse().findIndex((c) => c.mark?.kind === "in");
    const exits = replay.candles.filter((c) => c.mark?.kind === "out").length;
    if ((replay.position && age >= 2 && age <= 4 && exits >= 1) || seed > 400) return replay;
  }
}
