"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useScrollAnimation } from "@/components/showcase/scroll";
import { KINDS, type Lab } from "./LabBoard";
import "./education.css";

/** Every entry in words, with a filter. */
export function LabTable({ labs, isDe }: { labs: Lab[]; isDe: boolean }) {
  const [kind, setKind] = useState<string | null>(null);
  const shown = kind ? labs.filter((l) => l.category === kind) : labs;
  return (
    <section className="container ed-block" aria-labelledby="labs">
      <h2 id="labs" className="font-display">{isDe ? "Der ganze Notenspiegel der Praktika" : "The full lab transcript"}</h2>
      <p className="ed-lead">
        {isDe
          ? "28 Praktika und zwei Projekte am New Government Engineering College Raipur (CSVTU), mit Kursnummer, Punkten, Note und Leistungspunkten."
          : "28 labs and two projects at New Government Engineering College, Raipur, under CSVTU, with course code, marks, grade and credits."}
      </p>
      <div className="lt-kinds" role="group" aria-label={isDe ? "Nach Fach filtern" : "Filter by subject"}>
        <button type="button" aria-pressed={!kind} onClick={() => setKind(null)}>{isDe ? "Alle" : "All"} {labs.length}</button>
        {Object.entries(KINDS).map(([id, k]) => (
          <button key={id} type="button" aria-pressed={kind === id} style={{ "--led": k.color } as CSSProperties} onClick={() => setKind(kind === id ? null : id)}>
            <i />{k[isDe ? "de" : "en"]} {labs.filter((l) => l.category === id).length}
          </button>
        ))}
      </div>
      <ol className="lt-table">
        {shown.map((l) => (
          <li key={l.code} style={{ "--led": KINDS[l.category]?.color } as CSSProperties}>
            <b aria-label={`Semester ${l.semester}`}>{l.semester}</b>
            <div>
              <h3><i />{l.name}</h3>
              <p>{l.description}</p>
              <small>{l.code}, {l.session}</small>
            </div>
            <div>
              {l.marks}
              <small>{isDe ? "Note" : "Grade"} {l.grade}</small>
              <small>{l.credits} Cr, {isDe ? String(l.ects).replace(".", ",") : l.ects} ECTS</small>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const Lamp = ({ on, label }: { on: boolean; label: string }) => <span className="toy-lamp" data-on={on}><i />{label} <b>{on ? 1 : 0}</b></span>;

/** A full adder: three switches in, sum and carry out. The two lines of VHDL are the whole circuit. */
function Adder({ isDe }: { isDe: boolean }) {
  const [bits, setBits] = useState([true, false, true]);
  const [a, b, cin] = bits;
  const sum = (a !== b) !== cin;
  const carry = (a && b) || (cin && a !== b);
  return (
    <div className="toy">
      <p>{isDe ? "Ein Volladdierer zum Ausprobieren: Schalter umlegen." : "A full adder to try: flip the switches."}</p>
      <div className="toy-row">
        {["A", "B", "Cin"].map((name, i) => (
          <button key={name} type="button" role="switch" aria-checked={bits[i]} className="toy-switch" onClick={() => setBits(bits.map((v, k) => (k === i ? !v : v)))}>
            <i />{name}
          </button>
        ))}
        <Lamp on={sum} label="S" />
        <Lamp on={carry} label="Cout" />
      </div>
      <pre>{`S    <= A xor B xor Cin;\nCout <= (A and B) or (Cin and (A xor B));`}</pre>
    </div>
  );
}

/** A sensor on a slider: what the microcontroller reads, and the message it sends. */
function Sensor({ isDe }: { isDe: boolean }) {
  const [temp, setTemp] = useState(27);
  const raw = Math.round((temp / 50) * 1023);
  return (
    <div className="toy">
      <label>
        {isDe ? "Ein Fühler zum Ausprobieren: Temperatur verschieben." : "A sensor to try: move the temperature."}
        <input type="range" min={0} max={50} value={temp} onChange={(e) => setTemp(+e.target.value)} style={{ "--v": `${temp * 2}%` } as CSSProperties} />
      </label>
      <div className="toy-row">
        <span className="toy-lcd font-vt323">{temp}°C</span>
        <span className="toy-bits" aria-hidden="true">{raw.toString(2).padStart(10, "0").split("").map((v, i) => <i key={i} data-on={v === "1"} />)}</span>
        <Lamp on={temp >= 30} label={isDe ? "Lüfter" : "Fan"} />
      </div>
      <pre>{`analogRead(A0)  // ${raw}\nPUBLISH lab/temperature {"c": ${temp}}`}</pre>
    </div>
  );
}

const text = {
  en: {
    training: "Training outside the classroom",
    iot: { name: "Certified IoT Professional", by: "TechnoScripts, Pune (ISO 9001:2015 certified)", when: "July to August 2018, one month, rated \"Excellent\"", text: "Selected through an internship process to work under senior engineers in the Embedded Development Department. Focused on microcontroller programming (ARM, Arduino), sensor integration, automated data acquisition, and IoT communication protocols including MQTT, HTTP, and WebSockets." },
    vlsi: { name: "VLSI Design (VHDL)", by: "Success Gate (ISO 9001:2008 certified)", when: "May to July 2017, 45 days", text: "Intensive training program focused on digital logic design, combinational and sequential circuit synthesis, finite state machines, and hardware verification using VHDL. Built and simulated functional models for real-world systems including traffic light controllers and elevator logic." },
    letters: "Letters of appreciation",
    lettersLead: "From New Government Engineering College, Raipur, for work beside the degree.",
    items: [
      { name: "First-Ever GEC Alumni Meet", text: "For leading the student organizing team for the first-ever New Government Engineering College Raipur Alumni Meet." },
      { name: "Aayam Cultural Fest", text: "For leading sports management operations during the annual Aayam Cultural Fest." },
      { name: "Aavesh Technical Fest", text: "For videography direction and technical media coverage at the Aavesh Technical Fest." },
    ],
    seal: "GEC Raipur",
  },
  de: {
    training: "Weiterbildung neben dem Studium",
    iot: { name: "Certified IoT Professional", by: "TechnoScripts, Pune (ISO 9001:2015 zertifiziert)", when: "Juli bis August 2018, ein Monat, Bewertung „Exzellent“", text: "Praktische Mitarbeit unter Anleitung von Senior Engineers im Bereich Embedded Systems. Schwerpunkte: Mikrocontroller-Programmierung (ARM, Arduino), Sensorintegration, automatisierte Datenerfassung und IoT-Übertragungsprotokolle (MQTT, HTTP, WebSockets)." },
    vlsi: { name: "VLSI Design (VHDL)", by: "Success Gate (ISO 9001:2008 zertifiziert)", when: "Mai bis Juli 2017, 45 Tage", text: "Intensives Trainingsprogramm für digitalen Logikentwurf, kombinatorische und sequentielle Schaltungssynthese, Zustandsautomaten (FSM) und Hardwareverifikation mittels VHDL. Simulation realer Systeme einschließlich Ampelsteuerungen und Aufzugsteuerungen." },
    letters: "Anerkennungsschreiben",
    lettersLead: "Vom New Government Engineering College, Raipur, für Engagement neben dem Studium.",
    items: [
      { name: "Erstes GEC-Alumni-Treffen", text: "Für die Leitung des studentischen Organisationsteams beim ersten Alumni-Treffen des New Government Engineering College Raipur." },
      { name: "Aayam Kulturfestival", text: "Für die Leitung des Sport- und Veranstaltungsmanagements beim jährlichen Hochschulkulturfestival Aayam." },
      { name: "Aavesh Technik-Festival", text: "Für technische Medienberichterstattung und Videoregie während des Aavesh Tech Fest." },
    ],
    seal: "GEC Raipur",
  },
};

export function Training({ isDe }: { isDe: boolean }) {
  const t = text[isDe ? "de" : "en"];
  return (
    <section className="container ed-block" aria-labelledby="training">
      <h2 id="training" className="font-display">{t.training}</h2>
      <div className="ed-training">
        {([[t.iot, Sensor], [t.vlsi, Adder]] as const).map(([x, Toy]) => (
          <article key={x.name}>
            <h3 className="font-display">{x.name}</h3>
            <p className="ed-by">{x.by}<br />{x.when}</p>
            <p>{x.text}</p>
            <Toy isDe={isDe} />
          </article>
        ))}
      </div>
    </section>
  );
}

/** Three letters that start as one pile and are dealt out as they come into view. */
export function Letters({ isDe }: { isDe: boolean }) {
  const t = text[isDe ? "de" : "en"];
  const root = useRef<HTMLElement>(null);
  useScrollAnimation(root, ({ gsap }, el) => {
    const cards = el.querySelectorAll<HTMLElement>(".ed-letter");
    const middle = cards[1];
    gsap.from(cards, {
      x: (i, card: HTMLElement) => middle.offsetLeft - card.offsetLeft,
      y: (i, card: HTMLElement) => (middle.offsetTop - card.offsetTop) + i * 6,
      rotation: (i) => [-3, 2, 5][i],
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 65%", end: "top 15%", scrub: 0.5 },
    });
  });
  return (
    <section ref={root} className="container ed-block" aria-labelledby="letters">
      <h2 id="letters" className="font-display">{t.letters}</h2>
      <p className="ed-lead">{t.lettersLead}</p>
      <div className="ed-letters">
        {t.items.map((x, i) => (
          <article key={x.name} className="ed-letter" style={{ "--lean": `${[-1.4, 0.9, 2][i]}deg` } as CSSProperties}>
            <h3 className="font-display">{x.name}</h3>
            <p>{x.text}</p>
            <span className="font-display">{t.seal}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
