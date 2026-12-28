import { ArrowUpRight, Download } from "lucide-react";
import { SCOREDECK_DOWNLOAD, SCOREDECK_PAGE } from "@/lib/scoredeck";
import LitText from "../LitText";
import PinnedStage from "../PinnedStage";
import ShotRail from "../ShotRail";
import ShowEnd from "../ShowEnd";

const COPY = {
  en: {
    statement: "A score belongs where you already look. Not in another browser tab, and not behind three adverts.",
    stage: "A Mac opens, and the camera visits the four places ScoreDeck shows a score.",
    step: (n: number) => `Step ${n}`,
    steps: [
      { title: "Open your Mac", text: "ScoreDeck follows the teams you picked, in cricket, football, basketball and Formula 1. Nothing else gets in." },
      { title: "The menu bar", text: "The score stays at the top of the screen. Click it for every match that is on, and what comes next." },
      { title: "The notch", text: "A six, a goal or a wicket opens out of the camera housing, then folds away again. There are 44 moments, each with its own animation." },
      { title: "The widget", text: "Small, medium or large. Each one can follow its own sport, team or league, and it is redrawn about once a minute during play." },
      { title: "The window", text: "For when a glance is not enough: every ball of the over, line-ups, tables, standings and news." },
    ],
    rail: "Four sports, one window",
    shots: [
      { title: "Cricket", text: "Every ball of the over, the batters and the bowlers.", alt: "The ScoreDeck window with a cricket scorecard." },
      { title: "Football", text: "Line-ups with free photos. A player without one gets a shirt with their number.", alt: "Two football line-ups with shirt numbers, positions, goals and managers." },
      { title: "Basketball", text: "Points in each quarter, and a chart of who led and when.", alt: "A finished NBA game, with the points in each quarter and a chart of the lead." },
      { title: "Formula 1", text: "Cars drive around the real outline of the next circuit.", alt: "The next race weekend, with cars on a map of the Bahrain circuit." },
    ],
    endTitle: "Free, with nothing to sign up for",
    endText: "No account, no adverts, no tracking. It runs on macOS 15 Sequoia or later, and the code is open.",
    download: "DOWNLOAD FOR MAC",
    page: "SEE THE APP PAGE",
  },
  de: {
    statement: "Ein Spielstand gehört dorthin, wo du sowieso hinschaust. Nicht in den nächsten Browser-Tab und nicht hinter drei Werbebanner.",
    stage: "Ein Mac klappt auf, und die Kamera besucht die vier Orte, an denen ScoreDeck einen Spielstand zeigt.",
    step: (n: number) => `Schritt ${n}`,
    steps: [
      { title: "Mac aufklappen", text: "ScoreDeck folgt den Teams, die du ausgesucht hast: Cricket, Fußball, Basketball und Formel 1. Sonst kommt nichts durch." },
      { title: "Die Menüleiste", text: "Der Spielstand bleibt am oberen Bildschirmrand. Ein Klick zeigt jedes laufende Spiel und was als Nächstes kommt." },
      { title: "Die Notch", text: "Ein Six, ein Tor oder ein Wicket öffnet sich aus dem Kameragehäuse und klappt wieder ein. Es gibt 44 Momente, jeder mit eigener Animation." },
      { title: "Das Widget", text: "Klein, mittel oder groß. Jedes kann einem eigenen Sport, Team oder einer eigenen Liga folgen und wird während des Spiels etwa einmal pro Minute neu gezeichnet." },
      { title: "Das Fenster", text: "Wenn ein Blick nicht reicht: jeder Ball des Overs, Aufstellungen, Tabellen, Wertungen und Nachrichten." },
    ],
    rail: "Vier Sportarten, ein Fenster",
    shots: [
      { title: "Cricket", text: "Jeder Ball des Overs, dazu Schlagleute und Bowler.", alt: "Das ScoreDeck-Fenster mit einer Cricket-Scorecard." },
      { title: "Fußball", text: "Aufstellungen mit freien Fotos. Wer keins hat, bekommt ein Trikot mit Nummer.", alt: "Zwei Fußball-Aufstellungen mit Rückennummern, Positionen, Toren und Trainern." },
      { title: "Basketball", text: "Punkte pro Viertel und ein Diagramm, wer wann vorn lag.", alt: "Ein beendetes NBA-Spiel mit den Punkten pro Viertel und einem Diagramm der Führung." },
      { title: "Formel 1", text: "Autos fahren um den echten Umriss der nächsten Strecke.", alt: "Das nächste Rennwochenende mit Autos auf einer Karte der Strecke in Bahrain." },
    ],
    endTitle: "Kostenlos und ohne Anmeldung",
    endText: "Kein Konto, keine Werbung, kein Tracking. Läuft ab macOS 15 Sequoia, und der Code ist offen.",
    download: "FÜR MAC LADEN",
    page: "ZUR APP-SEITE",
  },
};

const SHOTS = [
  { src: "/projects/scoredeck/scorecard-light.png", width: 2080, height: 1400 },
  { src: "/projects/scoredeck/lineups-dark.png", width: 1720, height: 1252 },
  { src: "/projects/scoredeck/game-dark.png", width: 2080, height: 1400 },
  { src: "/projects/scoredeck/race-dark.png", width: 2080, height: 1400 },
];

export default function ScoreDeckShow({ isDe }: { isDe: boolean }) {
  const t = COPY[isDe ? "de" : "en"];
  return (
    <>
      <LitText>{t.statement}</LitText>
      <PinnedStage
        label={t.stage}
        steps={t.steps}
        stepLabel={t.step}
        poster="/projects/scoredeck/stage.webp"
        scene={() => import("../scenes/mac").then((m) => m.default)}
      />
      <ShotRail title={t.rail} shots={SHOTS.map((s, i) => ({ ...s, ...t.shots[i] }))} />
      <ShowEnd title={t.endTitle} text={t.endText}>
        <a href={SCOREDECK_DOWNLOAD} target="_blank" rel="noopener noreferrer" className="btn-tactile-primary">
          <Download size={15} aria-hidden="true" /> <span>{t.download}</span>
        </a>
        <a href={SCOREDECK_PAGE} target="_blank" rel="noopener noreferrer" className="btn-tactile-secondary">
          <ArrowUpRight size={15} aria-hidden="true" /> <span>{t.page}</span>
        </a>
      </ShowEnd>
    </>
  );
}
