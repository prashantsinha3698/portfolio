import LitText from "../LitText";
import PinnedStage from "../PinnedStage";
import ThreeClocks from "../ThreeClocks";

const COPY = {
  en: {
    statement: "Placing an order is the easy part. OnyxFlow is about everything that can go wrong straight after.",
    stage: "A block of onyx opens layer by layer, and a signal drops through all five parts of the engine.",
    step: (n: number) => `Step ${n}`,
    steps: [
      { title: "One block, five layers", text: "Each part of OnyxFlow does one job, so it can be tested and replaced without touching the rest. Scroll to take the lid off." },
      { title: "Market data", text: "Live prices for crypto futures come in over a WebSocket and are grouped into candles. If the line drops, it reconnects by itself." },
      { title: "Indicators", text: "Finished candles are worked out once and kept in memory. Only the one still open is updated." },
      { title: "Strategies", text: "The rules for getting in and out are plug-ins, chosen in a settings file. This is the layer I am working on now." },
      { title: "Risk check", text: "Every order goes through one gate: how large it is, how much margin it needs, and where its stop sits." },
      { title: "Orders and records", text: "Each order carries its own ID and is written to a local database. After a crash, that is how the engine finds its place again." },
    ],
    standTitle: "Where it stands",
    standLead: "OnyxFlow is not live. I am still building it and testing different strategies.",
    board: [
      { title: "Built", text: "The engine around the strategies.", items: ["Live prices, candles and indicators", "Order IDs and recovery after a crash", "A local dashboard to watch it and stop it"] },
      { title: "Testing now", text: "The rules that decide when to trade.", items: ["Several strategies for getting in and out", "On past prices, and on live prices with paper money", "Solana, Bitcoin and Ethereum futures"] },
      { title: "Not yet", text: "So you know what this page is not.", items: ["No public version to try", "No code on GitHub", "No results to show, and no promise of any"] },
    ],
  },
  de: {
    statement: "Eine Order abzuschicken ist der leichte Teil. Bei OnyxFlow geht es um alles, was direkt danach schiefgehen kann.",
    stage: "Ein Block aus Onyx öffnet sich Schicht für Schicht, und ein Signal fällt durch alle fünf Teile der Engine.",
    step: (n: number) => `Schritt ${n}`,
    steps: [
      { title: "Ein Block, fünf Schichten", text: "Jeder Teil von OnyxFlow hat genau eine Aufgabe. So lässt er sich testen und austauschen, ohne den Rest anzufassen. Scroll weiter, dann geht der Deckel ab." },
      { title: "Marktdaten", text: "Live-Kurse für Krypto-Futures kommen über einen WebSocket und werden zu Kerzen gebündelt. Reißt die Leitung ab, verbindet sie sich von selbst neu." },
      { title: "Indikatoren", text: "Fertige Kerzen werden einmal berechnet und im Speicher behalten. Aktualisiert wird nur die, die noch offen ist." },
      { title: "Strategien", text: "Die Regeln für Einstieg und Ausstieg sind Plug-ins, ausgewählt in einer Einstellungsdatei. An dieser Schicht arbeite ich gerade." },
      { title: "Risikoprüfung", text: "Jede Order muss durch dasselbe Tor: wie groß sie ist, wie viel Margin sie braucht und wo ihr Stop liegt." },
      { title: "Orders und Protokoll", text: "Jede Order trägt ihre eigene ID und landet in einer lokalen Datenbank. Nach einem Absturz findet die Engine so wieder an ihren Platz." },
    ],
    standTitle: "Der Stand der Dinge",
    standLead: "OnyxFlow ist nicht live. Ich baue noch daran und teste verschiedene Strategien.",
    board: [
      { title: "Gebaut", text: "Die Engine rund um die Strategien.", items: ["Live-Kurse, Kerzen und Indikatoren", "Order-IDs und Wiederanlauf nach einem Absturz", "Ein lokales Dashboard zum Beobachten und Stoppen"] },
      { title: "Gerade im Test", text: "Die Regeln, die über einen Trade entscheiden.", items: ["Mehrere Strategien für Einstieg und Ausstieg", "Mit alten Kursen und mit Live-Kursen und Spielgeld", "Futures auf Solana, Bitcoin und Ethereum"] },
      { title: "Noch nicht", text: "Damit klar ist, was diese Seite nicht ist.", items: ["Keine öffentliche Version zum Ausprobieren", "Kein Code auf GitHub", "Keine Ergebnisse und keine Versprechen"] },
    ],
  },
};

export default function OnyxflowShow({ isDe }: { isDe: boolean }) {
  const t = COPY[isDe ? "de" : "en"];
  return (
    <>
      <LitText>{t.statement}</LitText>
      <PinnedStage
        label={t.stage}
        steps={t.steps}
        stepLabel={t.step}
        poster="/projects/onyxflow/stage.webp"
        scene={() => import("../scenes/stack").then((m) => m.default)}
      />
      <ThreeClocks isDe={isDe} />
      <section id="status" className="show-section" style={{ scrollMarginTop: "3.75rem" }}>
        <h2>{t.standTitle}</h2>
        <p className="show-lead">{t.standLead}</p>
        <div className="stand">
          {t.board.map((column, i) => (
            <div key={column.title} className={i === 1 ? "is-now" : undefined}>
              <h3>{column.title}</h3>
              <p>{column.text}</p>
              <ul>
                {column.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
