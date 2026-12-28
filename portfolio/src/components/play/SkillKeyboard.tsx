"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Search, X } from "lucide-react";
import { smoothScrollTo } from "@/lib/scroll";
import type { KeyboardScene } from "./keyboardScene";
import { usePinnedScene } from "./usePinnedScene";
import "./skills.css";

interface Skill { name: string; detail: string; hasDot?: boolean }
export interface SkillGroup { id: string; title: string; description: string; skills: Skill[] }

export const TONES = [
  { c: "#c0391e", ct: "#fff6e8" },
  { c: "#ecb937", ct: "#17151a" },
  { c: "#2e6b5b", ct: "#fdf6e6" },
  { c: "#5a3fc4", ct: "#fdf6e6" },
  { c: "#8cc3d4", ct: "#17151a" },
];

const copy = {
  en: {
    stage: "My skills as a keyboard",
    title: "33 skills, five rows",
    start: "Every key is something I've worked with. Scroll to go through the rows, press a key to read about it, or just type.",
    end: "That's the whole board.",
    search: "Type a skill",
    placeholder: "Type a skill, like batch or API",
    clear: "Clear",
    none: "No key for that. It may still be something I can learn.",
    found: (n: number) => (n === 1 ? "1 key" : `${n} keys`),
    row: (n: number) => `Row ${n}`,
    main: "The dot marks what I've used most.",
    ledger: "The same keys, written out",
    ledgerLead: "For reading, printing and searching the page.",
    rows: "Rows",
  },
  de: {
    stage: "Meine Kenntnisse als Tastatur",
    title: "33 Kenntnisse, fünf Reihen",
    start: "Jede Taste ist etwas, womit ich gearbeitet habe. Scrollen Sie durch die Reihen, drücken Sie eine Taste für Details oder tippen Sie einfach los.",
    end: "Das ist die ganze Tastatur.",
    search: "Kenntnis eintippen",
    placeholder: "z. B. Batch oder API",
    clear: "Löschen",
    none: "Dafür gibt es keine Taste. Lernen kann ich es trotzdem.",
    found: (n: number) => (n === 1 ? "1 Taste" : `${n} Tasten`),
    row: (n: number) => `Reihe ${n}`,
    main: "Der Punkt markiert, was ich am meisten genutzt habe.",
    ledger: "Dieselben Tasten, ausgeschrieben",
    ledgerLead: "Zum Lesen, Drucken und Durchsuchen der Seite.",
    rows: "Reihen",
  },
};

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function SkillKeyboard({ groups, summary, isDe }: { groups: SkillGroup[]; summary: string[]; isDe: boolean }) {
  const c = copy[isDe ? "de" : "en"];
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);

  const keys = useMemo(
    () => groups.flatMap((g, row) => g.skills.map((s) => ({ id: `${g.id}/${s.name}`, row, name: s.name, detail: s.detail, main: !!s.hasDot, text: plain(`${s.name} ${s.detail} ${g.title}`) }))),
    [groups]
  );
  const wanted = plain(query.trim());
  const hits = useMemo(() => (wanted ? keys.filter((k) => wanted.split(/\s+/).every((w) => k.text.includes(w))) : null), [keys, wanted]);

  const { mode, ready, scene } = usePinnedScene<KeyboardScene>(
    section,
    host,
    async (el, onLost) => {
      const { buildKeyboard } = await import("./keyboardScene");
      return buildKeyboard(
        el,
        keys.map((k) => ({ id: k.id, row: k.row, label: k.name, main: k.main })),
        TONES,
        {
          onLost,
          panel: () => {
            const p = panel.current;
            if (!p) return { left: 0, bottom: 0 };
            return el.clientWidth >= 900 ? { left: p.offsetLeft + p.offsetWidth, bottom: 0 } : { left: 0, bottom: p.offsetHeight };
          },
        }
      );
    },
    (progress, built) => {
      const at = progress * (groups.length + 1.4);
      built.turn(at);
      setStep(Math.min(groups.length + 1, Math.floor(at + 0.13)));
    }
  );

  useEffect(() => { scene.current?.find(hits ? hits.map((h) => h.id) : null); }, [hits, ready, scene]);
  useEffect(() => { scene.current?.press(picked); }, [picked, ready, scene]);

  // Anyone who starts typing while the keyboard is on the screen is searching.
  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === " ") return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable], [role=dialog]")) return;
      const r = section.current?.getBoundingClientRect();
      if (!r || r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.7) return;
      field.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready]);

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    setQuery("");
    const top = el.getBoundingClientRect().top + scrollY - 60;
    smoothScrollTo(top + ((i + 0.12) / (groups.length + 1.4)) * (el.offsetHeight - innerHeight + 60), { duration: 800 });
  };

  const onPointerUp = (e: PointerEvent) => {
    const p = press.current;
    press.current = null;
    if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) return;
    const id = scene.current?.point(e.clientX, e.clientY);
    if (id) setPicked((was) => (was === id ? null : id));
  };

  const group = step >= 1 && step <= groups.length ? groups[step - 1] : null;
  const chosen = keys.find((k) => k.id === picked);
  const search = (
    <div className="sk-search">
      <Search size={17} aria-hidden="true" />
      <input
        ref={field}
        type="text"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setPicked(null); }}
        onKeyDown={(e) => { if (e.key === "Escape") { setQuery(""); e.currentTarget.blur(); } }}
        placeholder={c.placeholder}
        aria-label={c.search}
        autoComplete="off"
        spellCheck={false}
      />
      {query && <button type="button" onClick={() => setQuery("")} aria-label={c.clear}><X size={16} aria-hidden="true" /></button>}
    </div>
  );
  const chip = (k: (typeof keys)[number]) => (
    <button key={k.id} type="button" className="sk-chip" style={{ "--c": TONES[k.row].c, "--ct": TONES[k.row].ct } as CSSProperties} aria-pressed={picked === k.id} onClick={() => setPicked(picked === k.id ? null : k.id)}>
      {k.name}
    </button>
  );

  return (
    <>
      {mode !== "flat" && (
        <section ref={section} className="sk" data-ready={ready} aria-label={c.stage} style={{ "--steps": groups.length + 2 } as CSSProperties}>
          <div className="sk-stage">
            <div
              ref={host}
              className="sk-view"
              aria-hidden="true"
              onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY }; }}
              onPointerUp={onPointerUp}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                e.currentTarget.style.cursor = scene.current?.point(e.clientX, e.clientY) ? "pointer" : "default";
              }}
              onPointerLeave={() => scene.current?.leave()}
            />
            <div className="sk-panel" ref={panel}>
              {search}
              <div className="sk-words" key={hits ? "search" : step}>
                {hits ? (
                  <>
                    <h2 className="font-display">{hits.length ? c.found(hits.length) : c.none}</h2>
                    <div className="sk-chips">{hits.slice(0, 12).map(chip)}</div>
                  </>
                ) : group ? (
                  <>
                    <p className="sk-row" style={{ "--c": TONES[step - 1].c, "--ct": TONES[step - 1].ct } as CSSProperties}>{c.row(step)}</p>
                    <h2 className="font-display">{group.title}</h2>
                    <p>{group.description}.</p>
                    <div className="sk-chips">{keys.filter((k) => k.row === step - 1).map(chip)}</div>
                  </>
                ) : (
                  <>
                    <h2 className="font-display">{step === 0 ? c.title : c.end}</h2>
                    <p>{step === 0 ? c.start : summary[1]}</p>
                    {step === 0 && <p className="sk-note">{c.main}</p>}
                  </>
                )}
              </div>
              <p className="sk-detail" aria-live="polite" data-on={!!chosen}>
                {chosen && <><b>{chosen.name}</b> {chosen.detail}.</>}
              </p>
              <ol className="sk-ticks" aria-label={c.rows}>
                {groups.map((g, i) => (
                  <li key={g.id}>
                    <button type="button" aria-label={g.title} aria-current={step === i + 1} style={{ "--c": TONES[i].c } as CSSProperties} onClick={() => goTo(i + 1)} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      <section className="container sk-ledger" aria-labelledby="ledger">
        <header>
          <div>
            <h2 id="ledger" className="font-display">{c.ledger}</h2>
            <p>{mode === "flat" ? summary[0] : c.ledgerLead}</p>
          </div>
          {mode === "flat" ? search : null}
        </header>
        <div className="sk-groups">
          {groups.map((g, row) => (
            <section key={g.id} className="sk-group" style={{ "--c": TONES[row].c, "--ct": TONES[row].ct } as CSSProperties}>
              <h3 className="font-display">{g.title}</h3>
              <p>{g.description}</p>
              <dl>
                {keys.filter((k) => k.row === row).map((k) => (
                  <div key={k.id} data-off={hits ? !hits.includes(k) : undefined}>
                    <dt>{k.name}{k.main && <i />}</dt>
                    <dd>{k.detail}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
