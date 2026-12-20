/**
 * Draws the link previews (Open Graph images, 1200x630) with headless Chrome:
 *   public/share/<page>.png
 *
 *   node tools/share.mjs          only images that are missing
 *   node tools/share.mjs --all    redraw everything (after changing share-card.html)
 *
 * Needs Google Chrome (set CHROME to its path if it isn't in the usual macOS place) and a
 * network connection for the fonts. Same card design as prashantsinha.dev.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TEMPLATE = path.join(ROOT, "tools/share-card.html");
const all = process.argv.includes("--all");
const HOST = "portfolio.prashantsinha.dev";
const icon = "../public/projects/scoredeck/icon.png";

const cards = [
  { out: "public/share/scoredeck.png", k: "Project 01 · Case study", h: "ScoreDeck", p: "A free Mac scoreboard for cricket, football, basketball and Formula 1: the problem, the design and the hard parts.", u: `${HOST}/projects/scoredeck`, b: "Swift · SwiftUI · WidgetKit", img: icon },
  { out: "public/share/scoredeck-de.png", k: "Projekt 01 · Fallstudie", h: "ScoreDeck", p: "Eine kostenlose Mac-Anzeigetafel für Cricket, Fußball, Basketball und Formel 1: Problem, Design und die kniffligen Teile.", u: `${HOST}/de/projects/scoredeck`, b: "Swift · SwiftUI · WidgetKit", img: icon },
];

let drawn = 0;
for (const { out, ...data } of cards) {
  const file = path.join(ROOT, out);
  if (fs.existsSync(file) && !all) continue;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync(CHROME, [
    "--headless=new", "--hide-scrollbars", "--virtual-time-budget=6000", "--window-size=1200,630",
    `--screenshot=${file}`, `${pathToFileURL(TEMPLATE)}#${encodeURIComponent(JSON.stringify(data))}`,
  ], { stdio: "ignore", timeout: 60_000 });
  console.log("drew", out);
  drawn++;
}
console.log(`${drawn} drawn, ${cards.length - drawn} already up to date`);
