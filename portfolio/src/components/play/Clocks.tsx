"use client";

import { useEffect, useState, type CSSProperties } from "react";

const copy = {
  en: { mine: "Raipur, India", yours: "Where you are", same: "We are in the same time zone.", ahead: "You are {h} ahead of me.", behind: "You are {h} behind me.", hour: "hour", hours: "hours" },
  de: { mine: "Raipur, Indien", yours: "Bei Ihnen", same: "Wir sind in derselben Zeitzone.", ahead: "Sie sind mir {h} voraus.", behind: "Sie sind {h} hinter mir.", hour: "Stunde", hours: "Stunden" },
};

const RAIPUR = 330; // minutes ahead of UTC, all year round

const minutes = (offset: number) => {
  const now = new Date();
  return (((now.getUTCHours() * 60 + now.getUTCMinutes() + offset) % 1440) + 1440) % 1440;
};
const digits = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function Clock({ name, at }: { name: string; at: number | null }) {
  const night = at !== null && (at < 360 || at >= 1140);
  return (
    <div className="ck" data-night={night} style={{ "--h": `${((at ?? 0) / 720) * 360}deg`, "--m": `${((at ?? 0) % 60) * 6}deg` } as CSSProperties}>
      <span className="ck-face" aria-hidden="true"><i /><i /></span>
      <p>{name}<b className="font-vt323">{at === null ? "--:--" : digits(at)}</b></p>
    </div>
  );
}

/** Both times come from the reader's own clock. Nothing is looked up or sent. */
export default function Clocks({ isDe }: { isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const [now, setNow] = useState<{ mine: number; yours: number; gap: number } | null>(null);
  useEffect(() => {
    const read = () => {
      const offset = -new Date().getTimezoneOffset();
      setNow({ mine: minutes(RAIPUR), yours: minutes(offset), gap: offset - RAIPUR });
    };
    const first = setTimeout(read, 0);
    const timer = setInterval(read, 10000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);

  const gap = Math.abs(now?.gap ?? 0) / 60;
  const amount = `${gap.toLocaleString(isDe ? "de" : "en", { maximumFractionDigits: 2 })} ${gap === 1 ? c.hour : c.hours}`;
  return (
    <div className="cks">
      <Clock name={c.mine} at={now?.mine ?? null} />
      <Clock name={c.yours} at={now?.yours ?? null} />
      <p className="cks-gap">{!now ? "\u00a0" : now.gap === 0 ? c.same : (now.gap > 0 ? c.ahead : c.behind).replace("{h}", amount)}</p>
    </div>
  );
}
