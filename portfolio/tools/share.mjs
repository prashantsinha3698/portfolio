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

// The other pages: label, heading, text, button. Their picture is a photo of the page's own scene, tools/scenes/<page>-<language>.jpg.
const pages = {
  en: {
    home: ["Portfolio", "Prashant Sinha", "Salesforce developer. Projects, experience and résumé.", "Raipur, India"],
    projects: ["Projects", "Three projects, one console", "Plug in a cartridge: ScoreDeck, OnyxFlow or Quantfolio.", "Pick a cartridge"],
    onyxflow: ["Project 02 · In development", "OnyxFlow", "A trading engine that finds its place again after the power goes out.", "Python · SQLite · Flask"],
    quantfolio: ["Project 03 · Case study", "Quantfolio", "Portfolio analytics and optimization, to explore risk and allocation.", "Live demo"],
    experience: ["Experience", "Follow the parcel", "Salesforce development at Tata Consultancy Services, 2020 to 2022.", "Eight machines"],
    skills: ["Skills", "33 skills, five rows", "Every key is something I've worked with. Press one to read about it.", "Try the keyboard"],
    education: ["Education", "Four years, one circuit", "Electronics engineering: every chip on the board is a lab course I took.", "Switch it on"],
    about: ["About", "Who I am", "A software developer from Raipur, India, drawn in small cubes.", "Read the story"],
    contact: ["Contact", "Write me a letter", "About a role, a project or my work. It opens in your own email app.", "Pick a stamp"]
  },

  de: {
    home: ["Portfolio", "Prashant Sinha", "Salesforce-Entwickler. Projekte, Erfahrung und Lebenslauf.", "Raipur, Indien"],
    projects: ["Projekte", "Drei Projekte, eine Konsole", "Stecken Sie ein Modul ein: ScoreDeck, OnyxFlow oder Quantfolio.", "Modul wählen"],
    onyxflow: ["Projekt 02 · In Entwicklung", "OnyxFlow", "Eine Trading-Engine, die nach einem Stromausfall ihre Stelle wiederfindet.", "Python · SQLite · Flask"],
    quantfolio: ["Projekt 03 · Fallstudie", "Quantfolio", "Portfolio-Analyse und Optimierung, um Risiko und Verteilung zu verstehen.", "Live-Demo"],
    experience: ["Berufserfahrung", "Folgen Sie dem Paket", "Salesforce-Entwicklung bei Tata Consultancy Services, 2020 bis 2022.", "Acht Maschinen"],
    skills: ["Kenntnisse", "33 Kenntnisse, fünf Reihen", "Jede Taste ist etwas, womit ich gearbeitet habe.", "Tastatur testen"],
    education: ["Studium", "Vier Jahre, ein Schaltkreis", "Elektrotechnik: Jeder Chip auf der Platine ist ein Laborkurs.", "Einschalten"],
    about: ["Über mich", "Wer ich bin", "Ein Softwareentwickler aus Raipur, Indien, gezeichnet aus Würfeln.", "Zur Geschichte"],
    contact: ["Kontakt", "Schreiben Sie mir einen Brief", "Über eine Stelle, ein Projekt oder meine Arbeit.", "Briefmarke wählen"]
  },
};
for (const [lang, list] of Object.entries(pages)) {
  for (const [id, [k, h, p, b]] of Object.entries(list)) {
    const address = (lang === "de" ? "/de" : "") + (id === "home" ? "" : `${["onyxflow", "quantfolio"].includes(id) ? "/projects" : ""}/${id}`);
    cards.push({ out: `public/share/${id}${lang === "de" ? "-de" : ""}.png`, k, h, p, b, u: HOST + address, ...(id === "home" ? { avatar: true } : { scene: `scenes/${id}-${lang}.jpg` }) });
  }
}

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
