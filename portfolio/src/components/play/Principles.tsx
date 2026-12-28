"use client";

import { useEffect, useRef, useState } from "react";

const copy = {
  en: {
    title: "How I approach projects",
    items: [
      { title: "Understand data flow first", text: "Before writing code, I trace the exact payload shapes, entry points, and edge cases. Clear mental models save hours of refactoring." },
      { title: "Defensive engineering", text: "External services will fail, schemas will drift, and network calls will time out. Handling errors with clear logging makes recovery predictable." },
      { title: "AI assisted iteration", text: "I use modern AI tools like Codex and Claude Code to accelerate boilerplate, run tests, and explore libraries, while retaining full personal ownership of system design." },
    ],
    flow: {
      label: "Follow one order (made-up data)",
      tabs: ["Salesforce", "Message", "Factory"],
      notes: ["The delivery date is optional here, and nobody filled it in.", "So the message goes out with an empty tag.", "And the factory refuses it. Better found on paper than in production."],
    },
    line: { label: "Send something over a bad line", send: "Send", cut: "Cut the cable", again: "Plug it back in", wait: "wait", timeout: "no answer", busy: "503, too busy", ok: "200, delivered", saved: "saved for later, and I get a message" },
    review: {
      label: "The tool suggests, I decide",
      accept: "Accept", back: "Send back",
      wrong: "Look again: with 200 records that is 200 updates, and Salesforce stops a transaction after 150.",
      right: "Good catch. New suggestion:",
      done: "One update for the whole list. Merged.",
      restart: "Start again",
    },
  },
  de: {
    title: "Wie ich Projekte angehe",
    items: [
      { title: "Zuerst den Datenfluss verstehen", text: "Bevor ich Code schreibe, analysiere ich exakte Datenstrukturen, Einstiegspunkte und Grenzfälle. Ein klares mentales Systemmodell spart Stunden an nachträglichem Refactoring." },
      { title: "Defensive Softwarearchitektur", text: "Externe Schnittstellen fallen aus, Daten-Schemas ändern sich unerwartet und Netzwerkaufrufe laufen ins Timeout. Robuste Fehlerbehandlung mit aussagekräftigem Logging macht Systemausfälle vorhersehbar und beherrschbar." },
      { title: "KI-unterstützte Entwicklung", text: "Ich nutze moderne KI-Werkzeuge wie Codex und Claude Code, um Boilerplate-Code zu beschleunigen, Testsuites zu erstellen und Bibliotheken zu evaluieren. Das Gesamtsystemdesign und die Architekturentscheidungen bleiben dabei vollständig in meiner Hand." },
    ],
    flow: {
      label: "Einem Auftrag folgen (erfundene Daten)",
      tabs: ["Salesforce", "Nachricht", "Werk"],
      notes: ["Das Lieferdatum ist hier freiwillig, und niemand hat es ausgefüllt.", "Also geht die Nachricht mit einem leeren Feld hinaus.", "Und das Werk lehnt sie ab. Besser auf Papier entdeckt als im Betrieb."],
    },
    line: { label: "Etwas über eine schlechte Leitung schicken", send: "Senden", cut: "Kabel ziehen", again: "Wieder einstecken", wait: "warten", timeout: "keine Antwort", busy: "503, überlastet", ok: "200, zugestellt", saved: "für später gespeichert, und ich bekomme Bescheid" },
    review: {
      label: "Das Werkzeug schlägt vor, ich entscheide",
      accept: "Annehmen", back: "Zurückgeben",
      wrong: "Genauer hinsehen: Bei 200 Datensätzen sind das 200 Updates, und Salesforce bricht eine Transaktion nach 150 ab.",
      right: "Gut aufgepasst. Neuer Vorschlag:",
      done: "Ein Update für die ganze Liste. Übernommen.",
      restart: "Noch einmal",
    },
  },
};

type Copy = (typeof copy)["en"];

const shapes = [
  ["Opportunity {", '  StageName: "Closed Won",', "  Quantity:  500,", "  DueDate:   null", "}"],
  ["<order>", "  <status>won</status>", "  <quantity>500</quantity>", "  <due></due>", "</order>"],
  ["HTTP 400 Bad Request", "", "order.quantity  ok", "order.due       must not be empty", ""],
];

function Flow({ t }: { t: Copy["flow"] }) {
  const [step, setStep] = useState(0);
  return (
    <div className="pr-toy">
      <p>{t.label}</p>
      <div className="pr-tabs" role="group" aria-label={t.label}>
        {t.tabs.map((tab, i) => <button key={tab} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>{tab}</button>)}
      </div>
      <pre>{shapes[step].map((line, i) => <span key={i} data-mark={i === 3}>{line || " "}</span>)}</pre>
      <p className="pr-note" aria-live="polite">{t.notes[step]}</p>
    </div>
  );
}

function Line({ t }: { t: Copy["line"] }) {
  const [cut, setCut] = useState(false);
  const [log, setLog] = useState<{ text: string; tone: "bad" | "wait" | "good" }[]>([]);
  const [busy, setBusy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = () => {
    const lines: typeof log = [
      { text: `1  ${t.timeout}`, tone: "bad" },
      { text: `   ${t.wait} 1 s`, tone: "wait" },
      { text: `2  ${cut ? t.timeout : t.busy}`, tone: "bad" },
      { text: `   ${t.wait} 2 s`, tone: "wait" },
      cut ? { text: `3  ${t.timeout}`, tone: "bad" } : { text: `3  ${t.ok}`, tone: "good" },
      ...(cut ? [{ text: `   ${t.saved}`, tone: "good" as const }] : []),
    ];
    setLog([]);
    setBusy(true);
    let at = 350;
    timers.current = lines.map((line, i) => {
      const timer = setTimeout(() => {
        setLog((l) => [...l, line]);
        if (i === lines.length - 1) setBusy(false);
      }, at);
      at += i === 1 ? 700 : i === 3 ? 1300 : 420;
      return timer;
    });
  };
  return (
    <div className="pr-toy">
      <p>{t.label}</p>
      <div className="pr-tabs">
        <button type="button" onClick={send} disabled={busy}>{t.send}</button>
        <button type="button" aria-pressed={cut} onClick={() => setCut(!cut)} disabled={busy}>{cut ? t.again : t.cut}</button>
      </div>
      <pre aria-live="polite">{log.map((l) => <span key={l.text} data-tone={l.tone}>{l.text}</span>)}{(busy || !log.length) && <span className="pr-cursor"> </span>}</pre>
    </div>
  );
}

function Review({ t }: { t: Copy["review"] }) {
  const [state, setState] = useState<"first" | "wrong" | "second" | "done">("first");
  const late = state === "second" || state === "done";
  const lines = late ? ["+ update accounts;"] : ["+ for (Account a : accounts) {", "+   update a;", "+ }"];
  const note = { first: "", wrong: t.wrong, second: t.right, done: t.done }[state];
  return (
    <div className="pr-toy">
      <p>{t.label}</p>
      <div className="pr-tabs">
        {state === "done" ? (
          <button type="button" onClick={() => setState("first")}>{t.restart}</button>
        ) : (
          <>
            <button type="button" onClick={() => setState(late ? "done" : "wrong")}>{t.accept}</button>
            <button type="button" onClick={() => setState("second")} disabled={late}>{t.back}</button>
          </>
        )}
      </div>
      <pre>{lines.map((line) => <span key={line} data-tone="good">{line}</span>)}</pre>
      <p className="pr-note" aria-live="polite">{note}</p>
    </div>
  );
}

/** Three cards that stack while scrolling. Each one shows its idea at work. */
export default function Principles({ isDe }: { isDe: boolean }) {
  const t = copy[isDe ? "de" : "en"];
  const toys = [<Flow key="f" t={t.flow} />, <Line key="l" t={t.line} />, <Review key="r" t={t.review} />];
  return (
    <section className="container pr" aria-labelledby="approach">
      <h2 id="approach" className="font-display">{t.title}</h2>
      <ol>
        {t.items.map((x, i) => (
          <li key={x.title} data-tone={i}>
            <div>
              <h3 className="font-display">{x.title}</h3>
              <p>{x.text}</p>
            </div>
            {toys[i]}
          </li>
        ))}
      </ol>
    </section>
  );
}
