"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/** A time card with a hole for every month: two years in the first role, one in the second. */
export default function PunchCard({ isDe, company, roles }: { isDe: boolean; company: string; roles: [string, string] }) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [month, setMonth] = useState<number | null>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); seen.disconnect(); } }, { threshold: 0.35 });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  const name = (i: number) => new Date(Date.UTC(2020, i, 1)).toLocaleDateString(isDe ? "de-DE" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const say = isDe
    ? { card: "Stempelkarte", label: `36 Monate: 24 als ${roles[0]}, 12 als ${roles[1]}`, idle: "36 Monate. Zeigen oder tippen Sie auf ein Loch, um den Monat zu sehen.", no: "Nr. 001" }
    : { card: "Time card", label: `36 months: 24 as ${roles[0]}, 12 as ${roles[1]}`, idle: "36 months. Point at a hole, or tap it, to see which one it is.", no: "No. 001" };

  return (
    <div className="pc" ref={root} data-on={on} role="img" aria-label={say.label}>
      <div aria-hidden="true">
        <header><b className="font-display">{say.card}</b><span>{say.no}</span></header>
        <p className="pc-name">Prashant Sinha<span>{company}</span></p>
        <div className="pc-grid" onPointerLeave={() => setMonth(null)}>
          {[2020, 2021, 2022].map((year, row) => (
            <div key={year} className="pc-year">
              <b>{year}</b>
              {Array.from({ length: 12 }, (_, m) => (
                <i key={m} data-late={row === 2} data-here={month === row * 12 + m} style={{ "--i": row * 12 + m } as CSSProperties} onPointerEnter={() => setMonth(row * 12 + m)} />
              ))}
            </div>
          ))}
        </div>
        <p className="pc-say">{month === null ? say.idle : <><b>{name(month)}</b> {roles[month < 24 ? 0 : 1]}</>}</p>
      </div>
    </div>
  );
}
