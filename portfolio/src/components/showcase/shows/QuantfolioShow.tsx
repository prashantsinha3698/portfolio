import { ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import { QUANTFOLIO_DEMO, QUANTFOLIO_REPO } from "@/lib/quantfolio";
import FrontierExplorer from "../FrontierExplorer";
import LitText from "../LitText";
import PinnedStage from "../PinnedStage";
import ShotRail from "../ShotRail";
import ShowEnd from "../ShowEnd";

const COPY = {
  en: {
    statement: "Every return comes with a risk. Quantfolio measures both, then looks for a better balance.",
    stage: "A block of cubes, each one way to split the same money, falls into a chart of risk and return.",
    step: (n: number) => `Step ${n}`,
    steps: [
      { title: "One sum of money", text: "Each cube is one way to split it between five funds: large US companies, the Nasdaq, gold, government bonds and property." },
      { title: "Every split has a price", text: "Drop them onto a chart. Further right, the year was bumpier. Higher up, it paid more." },
      { title: "The edge", text: "No split gets past this line. It holds the best return for each level of risk, and the optimizer finds it without trying every cube." },
      { title: "The best balance", text: "One point on the line paid the most for the risk it took. In the app you can drag along the line and see what each mix holds." },
    ],
    words: { risk: "Risk", ret: "Return", best: "Best balance" },
    rail: "What the app shows you",
    shots: [
      { title: "Overview", text: "What the portfolio is worth, what it gained, and how the same money would have done in the S&P 500.", alt: "The Overview screen in Quantfolio, with the value of the portfolio as a line next to the S&P 500." },
      { title: "Performance", text: "How far it was ahead of the S&P 500 or behind it, on every single day.", alt: "The Performance screen, with a line that starts above zero and ends 5.8 points below it." },
      { title: "Risk", text: "How bad a bad day can be. Further down: which funds move together, and which carry most of the risk.", alt: "The Risk screen, with a bar for every size of daily gain or loss and marks at the worst 5% and 1% of days." },
      { title: "Rebalance", text: "How far each fund has drifted from its target, and what to buy and sell to get back.", alt: "The Rebalance screen, with a bar for each fund showing how far it is from its target." },
    ],
    endTitle: "Try it with your own portfolio",
    endText: "Enter your shares, or look around with one of three examples. The free server sleeps when nobody visits, so you see saved results for about a minute while it wakes up.",
    demo: "OPEN THE LIVE DEMO",
    repo: "READ THE CODE",
  },
  de: {
    statement: "Zu jeder Rendite gehört ein Risiko. Quantfolio misst beides und sucht dann ein besseres Verhältnis.",
    stage: "Ein Block aus Würfeln, jeder eine Aufteilung derselben Summe, fällt in ein Diagramm aus Risiko und Rendite.",
    step: (n: number) => `Schritt ${n}`,
    steps: [
      { title: "Eine Summe Geld", text: "Jeder Würfel ist eine Art, sie auf fünf Fonds zu verteilen: große US-Unternehmen, die Nasdaq, Gold, Staatsanleihen und Immobilien." },
      { title: "Jede Aufteilung hat ihren Preis", text: "Jetzt fallen sie in ein Diagramm. Weiter rechts war das Jahr unruhiger. Weiter oben hat es mehr eingebracht." },
      { title: "Die Kante", text: "Keine Aufteilung kommt über diese Linie. Sie zeigt die beste Rendite für jedes Risiko, und der Optimierer findet sie, ohne jeden Würfel auszuprobieren." },
      { title: "Das beste Verhältnis", text: "Ein Punkt auf der Linie brachte am meisten für sein Risiko. In der App kannst du die Linie entlangziehen und siehst, was in jeder Mischung steckt." },
    ],
    words: { risk: "Risiko", ret: "Rendite", best: "Bestes Verhältnis" },
    rail: "Was die App dir zeigt",
    shots: [
      { title: "Überblick", text: "Was das Portfolio wert ist, was es gebracht hat und was aus demselben Geld im S&P 500 geworden wäre.", alt: "Die Ansicht Overview in Quantfolio: der Wert des Portfolios als Linie neben dem S&P 500." },
      { title: "Performance", text: "Wie weit es an jedem einzelnen Tag vor oder hinter dem S&P 500 lag.", alt: "Die Ansicht Performance: eine Linie, die über null beginnt und 5,8 Punkte darunter endet." },
      { title: "Risiko", text: "Wie schlimm ein schlechter Tag werden kann. Weiter unten: welche Fonds sich gemeinsam bewegen und welche das meiste Risiko tragen.", alt: "Die Ansicht Risk: ein Balken für jede Größe von Tagesgewinn oder Tagesverlust, mit Marken bei den schlechtesten 5 % und 1 % der Tage." },
      { title: "Rebalancing", text: "Wie weit jeder Fonds von seinem Ziel abgekommen ist und welche Käufe und Verkäufe ihn zurückbringen.", alt: "Die Ansicht Rebalance: ein Balken für jeden Fonds zeigt den Abstand zu seinem Ziel." },
    ],
    endTitle: "Probier es mit deinem Portfolio",
    endText: "Gib deine Anteile ein oder schau dich mit einem von drei Beispielen um. Der kostenlose Server schläft, wenn niemand da ist. Bis er wach ist, siehst du etwa eine Minute lang gespeicherte Ergebnisse.",
    demo: "LIVE-DEMO ÖFFNEN",
    repo: "CODE LESEN",
  },
};

const SHOTS = ["dashboard", "performance", "risk", "rebalancing"].map((name) => ({ src: `/projects/quantfolio/${name}.webp`, width: 2304, height: 1296 }));

export default function QuantfolioShow({ isDe }: { isDe: boolean }) {
  const t = COPY[isDe ? "de" : "en"];
  return (
    <>
      <LitText>{t.statement}</LitText>
      <PinnedStage
        label={t.stage}
        steps={t.steps}
        stepLabel={t.step}
        poster="/projects/quantfolio/stage.webp"
        scene={() => import("../scenes/frontier").then((m) => m.buildFrontier(t.words))}
      />
      <FrontierExplorer isDe={isDe} />
      <ShotRail title={t.rail} shots={SHOTS.map((s, i) => ({ ...s, ...t.shots[i] }))} />
      <ShowEnd title={t.endTitle} text={t.endText}>
        <a href={QUANTFOLIO_DEMO} target="_blank" rel="noopener noreferrer" className="btn-tactile-primary">
          <ExternalLink size={15} aria-hidden="true" /> <span>{t.demo}</span>
        </a>
        <a href={QUANTFOLIO_REPO} target="_blank" rel="noopener noreferrer" className="btn-tactile-secondary">
          <GitHubIcon size={15} /> <span>{t.repo}</span>
        </a>
      </ShowEnd>
    </>
  );
}
