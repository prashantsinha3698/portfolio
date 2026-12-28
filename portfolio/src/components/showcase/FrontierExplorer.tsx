"use client";

import { useState } from "react";
import data from "@/data/frontier.json";

const COPY = {
  en: {
    title: "Slide along the edge",
    lead: "The orange line again, from the calmest mix to the one with the highest return. Move along it and watch where the money goes.",
    slider: "Position on the line, from the calmest mix to the highest return",
    calm: "Calmest",
    bold: "Highest return",
    best: "Best return for the risk",
    risk: "yearly swing",
    ret: "return over the year",
    riskAxis: "More risk",
    retAxis: "More return",
    today: "Example portfolio",
    funds: { SPY: "500 large US companies", QQQ: "100 large Nasdaq companies", GLD: "Gold", TLT: "Long US government bonds", VNQ: "US property" },
    note: (from: string, to: string) => `Real prices from ${from} to ${to}, never more than half in one fund. One past year, shown to explain the method. It is not advice.`,
  },
  de: {
    title: "Einmal an der Kante entlang",
    lead: "Noch einmal die orange Linie, vom ruhigsten Mix bis zum Mix mit der höchsten Rendite. Beweg dich darauf und sieh zu, wohin das Geld geht.",
    slider: "Position auf der Linie, vom ruhigsten Mix zur höchsten Rendite",
    calm: "Ruhigster Mix",
    bold: "Höchste Rendite",
    best: "Beste Rendite fürs Risiko",
    risk: "Schwankung im Jahr",
    ret: "Rendite in dem Jahr",
    riskAxis: "Mehr Risiko",
    retAxis: "Mehr Rendite",
    today: "Beispielportfolio",
    funds: { SPY: "500 große US-Unternehmen", QQQ: "100 große Nasdaq-Unternehmen", GLD: "Gold", TLT: "Lange US-Staatsanleihen", VNQ: "US-Immobilien" },
    note: (from: string, to: string) => `Echte Kurse vom ${from} bis ${to}, nie mehr als die Hälfte in einem Fonds. Ein vergangenes Jahr, um die Methode zu zeigen. Keine Anlageberatung.`,
  },
};

const RISK = [0.08, 0.31];
const RETURN = [-0.16, 0.17];
const x = (r: number) => Math.round(((r - RISK[0]) / (RISK[1] - RISK[0])) * 6000) / 10;
const y = (r: number) => Math.round((1 - (r - RETURN[0]) / (RETURN[1] - RETURN[0])) * 4000) / 10;
const line = data.frontier.map((p, i) => `${i ? "L" : "M"}${x(p.risk)} ${y(p.ret)}`).join("");
const bestIndex = data.frontier.reduce((b, p, i) => (p.sharpe > data.frontier[b].sharpe ? i : b), 0);

/** The optimizer's real answers, one for each stop of the slider. */
export default function FrontierExplorer({ isDe }: { isDe: boolean }) {
  const t = COPY[isDe ? "de" : "en"];
  const locale = isDe ? "de-DE" : "en-GB";
  const [i, setI] = useState(Math.floor(data.frontier.length / 3));
  const point = data.frontier[i];
  const last = data.frontier.length - 1;
  const pct = (v: number, digits = 1) => v.toLocaleString(locale, { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits });
  const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <section className="show-section">
      <h2>{t.title}</h2>
      <p className="show-lead">{t.lead}</p>
      <div className="edge">
        <div className="edge-chart">
          <svg viewBox="-14 -14 628 456" role="img" aria-label={`${t.riskAxis}, ${t.retAxis}`}>
            <path className="axis" d="M0 0V400H600" />
            <path className="zero" d={`M0 ${y(0)}H600`} />
            <text x="600" y="426" textAnchor="end">{t.riskAxis}</text>
            <text x="10" y="14">{t.retAxis}</text>
            <text className="soft" x="10" y={y(0) - 8}>0 %</text>
            {data.assets.map((a) => (
              <g key={a.ticker}>
                <circle className="fund" cx={x(a.risk)} cy={y(a.ret)} r="5" />
                <text className="soft" x={x(a.risk) + 11} y={y(a.ret) + 5}>{a.ticker}</text>
              </g>
            ))}
            <rect className="today" x={x(data.current.risk) - 5} y={y(data.current.ret) - 5} width="10" height="10" />
            <text className="soft" x={x(data.current.risk) + 12} y={y(data.current.ret) + 5}>{t.today}</text>
            <path className="line" d={line} />
            <g className="here" style={{ transform: `translate(${x(point.risk)}px, ${y(point.ret)}px)` }}>
              <rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" />
            </g>
          </svg>
        </div>
        <div className="edge-mix">
          <dl className="edge-now">
            <div>
              <dt>{t.risk}</dt>
              <dd>{pct(point.risk)}</dd>
            </div>
            <div>
              <dt>{t.ret}</dt>
              <dd>{pct(point.ret)}</dd>
            </div>
          </dl>
          <ul>
            {data.tickers.map((ticker, k) => (
              <li key={ticker}>
                <span>
                  <strong>{ticker}</strong> {t.funds[ticker as keyof typeof t.funds]}
                </span>
                <b>{pct(point.weights[k], 0)}</b>
                <i aria-hidden="true">
                  <i style={{ transform: `scaleX(${point.weights[k] / data.maxWeight})` }} />
                </i>
              </li>
            ))}
          </ul>
        </div>
        <div className="edge-control">
          <input
            type="range"
            min={0}
            max={last}
            value={i}
            onChange={(e) => setI(+e.target.value)}
            aria-label={t.slider}
            aria-valuetext={`${pct(point.risk)} ${t.risk}, ${pct(point.ret)} ${t.ret}`}
          />
          <div>
            <button type="button" onClick={() => setI(0)} aria-pressed={i === 0}>{t.calm}</button>
            <button type="button" onClick={() => setI(bestIndex)} aria-pressed={i === bestIndex}>{t.best}</button>
            <button type="button" onClick={() => setI(last)} aria-pressed={i === last}>{t.bold}</button>
          </div>
        </div>
        <p className="edge-note">{t.note(day(data.from), day(data.to))}</p>
      </div>
    </section>
  );
}
