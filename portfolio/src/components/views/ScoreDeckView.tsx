"use client";

import Image from "next/image";
import { Bell, Download, FileText, Flag, LayoutGrid, MonitorSmartphone, Newspaper, Shield, Sparkles, Users, ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import ProjectDocumentationLayout from "@/components/layout/ProjectDocumentationLayout";
import SectionLabel from "@/components/ui/SectionLabel";
import { getTranslation, Locale } from "@/locales";
import ProjectShot from "@/components/ui/ProjectShot";
import ScoreDeckShow from "@/components/showcase/shows/ScoreDeckShow";
import { SCOREDECK_DOWNLOAD, SCOREDECK_PAGE, scoredeckShot } from "@/lib/scoredeck";

interface ScoreDeckViewProps {
  locale: Locale;
}

const REPO = "https://github.com/prashantsinha3698/score-deck";
const img = (f: string) => `/projects/scoredeck/${f}`;

const h2Style = { fontFamily: "var(--font-display)", fontSize: "1.85rem", fontWeight: 400, letterSpacing: "0.02em", margin: "0.5rem 0 1rem" } as const;
const pStyle = { fontFamily: "var(--font-sans)", fontSize: "0.95rem", color: "var(--ink-secondary)", lineHeight: 1.7, marginBottom: "1.25rem" } as const;
const cardTitle = { fontFamily: "var(--font-display)", fontWeight: 400, letterSpacing: "0.03em", fontSize: "1.25rem", color: "var(--ink-primary)", marginBottom: "0.3rem" } as const;
const cardText = { fontFamily: "var(--font-sans)", fontSize: "0.86rem", color: "var(--ink-secondary)", lineHeight: 1.6 } as const;

function Figure({ src, width, height, alt, caption, gif = false }: { src: string; width: number; height: number; alt: string; caption: string; gif?: boolean }) {
  return (
    <figure style={{ margin: "0 0 1.75rem", border: "1px solid var(--border-primary)", background: "var(--bg-surface)", boxShadow: "var(--shadow-tactile-sm)" }}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        unoptimized={gif}
        sizes="(max-width: 768px) 100vw, 60vw"
        style={{ display: "block", width: "100%", height: "auto", borderBottom: "1px solid var(--border-subtle)" }}
      />
      <figcaption className="font-mono" style={{ padding: "0.65rem 1rem", fontSize: "0.75rem", color: "var(--ink-muted)", lineHeight: 1.5 }}>
        {caption}
      </figcaption>
    </figure>
  );
}

export default function ScoreDeckView({ locale }: ScoreDeckViewProps) {
  const t = getTranslation(locale);
  const s = t.scoredeckPage;
  const isDe = locale === "de";

  const technologies = [
    "Swift 6.2",
    "SwiftUI",
    "WidgetKit",
    "AppKit",
    "App Intents",
    "URLSession WebSockets",
    "Swift Testing",
    "Swift Package Manager",
    "macOS Keychain",
  ];

  const featureItems = isDe
    ? [
        { icon: MonitorSmartphone, title: "Menüleiste", desc: "Der Spielstand ist immer im Blick. Ein Klick zeigt jedes laufende Spiel und was als Nächstes kommt." },
        { icon: Sparkles, title: "Die Notch", desc: "Wickets, Tore, Führungswechsel und Rennstarts öffnen sich aus der Notch, jedes mit eigener Animation. 44 Arten insgesamt." },
        { icon: LayoutGrid, title: "Desktop-Widgets", desc: "Spielstände, dein Team, ein Countdown und die ICC-Rangliste, jedes in vier Stilen." },
        { icon: Users, title: "Nur deine Teams", desc: "15 Cricket-Nationen und 12 Ligen, 217 Fußballländer, 176 Vereine, alle 30 NBA-Teams und jedes Formel-1-Rennen. ScoreDeck folgt nur deiner Auswahl." },
        { icon: FileText, title: "Jeder Ball, jedes Tor", desc: "Scorecards mit jedem Ball des Overs, Aufstellungen mit Fotos, Box Scores, Tabellen, Teamform und ein Countdown bis zum nächsten Spiel." },
        { icon: Flag, title: "Formel 1", desc: "Autos fahren um die echte Strecke des nächsten Rennens, dazu Kalender, Podium und die Wertungen." },
        { icon: Bell, title: "Kein Start verpasst", desc: "Erinnerungen vor einem Spiel, ein Countdown in den letzten 10 Sekunden und ein Klick, um ein Spiel in den Kalender zu übernehmen." },
        { icon: Newspaper, title: "Nachrichten", desc: "Schlagzeilen von The Guardian, Gerüchte sind als Gerüchte gekennzeichnet." },
        { icon: Shield, title: "Datenschutz", desc: "Kein Konto, keine Werbung, kein Tracking. Deine Schlüssel bleiben im Schlüsselbund deines Macs." },
      ]
    : [
        { icon: MonitorSmartphone, title: "Menu bar", desc: "The score is always in sight. Click it for every match that is on and what comes next." },
        { icon: Sparkles, title: "The notch", desc: "Wickets, goals, lead changes and race starts open from the notch, each with its own animation. 44 kinds in all." },
        { icon: LayoutGrid, title: "Desktop widgets", desc: "Scores, your team, a countdown and the ICC rankings, each in four styles." },
        { icon: Users, title: "Only your teams", desc: "15 national cricket sides and 12 leagues, 217 football countries, 176 clubs, all 30 NBA teams, and every Formula 1 race. ScoreDeck follows your picks and nothing else." },
        { icon: FileText, title: "Every ball, every goal", desc: "Scorecards with every ball of the over, line-ups with photos, box scores, league tables, team form and a countdown to the next match." },
        { icon: Flag, title: "Formula 1", desc: "Cars race around the real outline of the next circuit, with the calendar, the podium and the standings." },
        { icon: Bell, title: "Never miss a start", desc: "Reminders before a match, a countdown in the last 10 seconds, and one click to add a fixture to your calendar." },
        { icon: Newspaper, title: "News", desc: "Headlines from The Guardian, with rumours labelled as rumours." },
        { icon: Shield, title: "Private by design", desc: "No account, ads or tracking. Your keys stay in your Mac's Keychain." },
      ];

  const updateItems = isDe
    ? [
        { title: "Updates mit einem Klick", desc: "Einmal am Tag fragt ScoreDeck bei GitHub nach der neuesten Version. Ein Klick lädt sie, prüft sie und startet die App neu. Dafür habe ich einen kleinen eigenen Updater geschrieben statt Sparkle: GitHub liefert Version, Datei und Prüfsumme bereits, und die App bleibt ohne fremden Code." },
        { title: "Erst prüfen, dann ersetzen", desc: "Die Adresse muss zu diesem Repository gehören, Größe und SHA-256 müssen stimmen, und die App darin muss ScoreDeck sein, neuer und unverändert. Sonst wird der Download verworfen und die alte Version bleibt. Was das nicht abdeckt: Wer mein GitHub-Konto übernähme, könnte eine Version veröffentlichen." },
        { title: "Ein ruhiger Moment", desc: "Automatisches Installieren ist aus, bis man es einschaltet. Dann wartet es, bis kein Spiel läuft und das Fenster geschlossen ist. Beim Anmelden öffnen ist ebenfalls neu und bleibt nach einem Update erhalten." },
      ]
    : [
        { title: "Updates with one click", desc: "Once a day ScoreDeck asks GitHub for the newest version. One click downloads it, checks it and restarts. I wrote a small updater of my own instead of using Sparkle: GitHub already gives the version, the file and its checksum, and the app stays free of other people's code." },
        { title: "Check first, then replace", desc: "The address has to be this repository's, the size and SHA-256 have to match, and the app inside has to be ScoreDeck, newer and unchanged. Otherwise the download is thrown away and the old version stays. What this does not cover: someone who took over my GitHub account could publish a version." },
        { title: "A quiet moment", desc: "Installing by itself is off until you turn it on. It then waits until no match is on and the window is closed. Open at login is new too, and stays on after an update." },
      ];

  const newsItems = isDe
    ? [
        { title: "Titel und Sterne", desc: "Jedes Team mit einem großen Titel hat einen Tab mit gezeichneten Pokalen und Jahreszahlen. Kein kostenloser Dienst führt diese Titel, deshalb liest ein Skript die Sieger aus Wikipedia in eine Textdatei. Verliert eine neue Liste ein Zehntel ihrer Zeilen, wird sie abgelehnt." },
        { title: "Vier Widget-Stile", desc: "Drei neue Widgets: Mein Team, Countdown und ICC-Rangliste. Jedes Widget gibt es in vier Stilen: wie bisher, als grüne Anzeigetafel, als Fallblattanzeige vom Bahnhof oder nur mit Wörtern und Zahlen." },
        { title: "Ranglisten und 217 Länder", desc: "ICC-Ranglisten für Tests, ODIs und T20s, dazu 217 Fußballländer mit ihrem nächsten Turnier. Eine Tabelle mit zu wenigen Teams oder falscher Reihenfolge wird ignoriert, die letzte gute bleibt stehen." },
      ]
    : [
        { title: "Honours and stars", desc: "A team with a major title has a tab of drawn trophies and the years they were won. No free service lists them, so a script reads the winners from Wikipedia into one text file. A newer list that has lost a tenth of its lines is refused." },
        { title: "Four widget styles", desc: "Three new widgets: My team, Countdown and ICC rankings. Every widget comes in four styles: the look it had, a green village scoreboard, a station's flip board, or only words and numbers." },
        { title: "Rankings and 217 countries", desc: "The ICC rankings for Tests, ODIs and T20s, and 217 football countries with their next tournament. A table with too few teams, or out of order, is ignored and the last good one stays." },
      ];

  const constraints = isDe
    ? [
        { title: "Nur kostenlose Quellen", desc: "Jeder Dienst hat ein Limit. CricketData erlaubt 100 Anfragen am Tag, football-data.org 10 pro Minute." },
        { title: "Kein Server", desc: "Jede Person nutzt ihre eigenen Schlüssel, denn die Dienste erlauben nicht, einen gemeinsam zu verwenden." },
        { title: "Ehrlich bei Verzögerungen", desc: "Ein Spielstand aus einer langsamen Quelle darf nie so aussehen, als wäre er live." },
      ]
    : [
        { title: "Free sources only", desc: "Every service has a limit. CricketData allows 100 requests a day, football-data.org 10 a minute." },
        { title: "No server", desc: "Each person uses their own keys, because the services do not allow sharing one." },
        { title: "Honest about delay", desc: "A score from a slow source must never look live." },
      ];

  const designItems = isDe
    ? [
        { title: "Drei Orte, ein Blick", desc: "Die Menüleiste zeigt den Spielstand, die Notch kündigt Momente an, und Widgets halten den Desktop aktuell. Das Fenster ist für die Details da." },
        { title: "Momente an der Notch", desc: "Eine Karte wächst seitlich aus dem Kameragehäuse und taucht kurz ab: eine Zeichnung auf der einen Seite, was passiert ist auf der anderen, darunter wer es war. Jede der 44 Arten hat ihre eigene Animation, vom wegfliegenden Wicket bis zur Zielflagge. Sie warten höflich auf andere Notch-Apps wie Vorssaint, statt mit ihnen zu kämpfen." },
        { title: "Sichtbare Aktualität", desc: "Jeder laufende Spielstand zeigt sein Alter. LIVE braucht einen frischen Stand aus einer schnellen Quelle. Eine langsame Quelle wird als DELAYED markiert." },
        { title: "Ein Willkommen, das erklärt", desc: "Sechs Schritte: Teams wählen, festlegen, wie live es sein soll, Schlüssel eintragen, auf einer Mac-Zeichnung ausprobieren, wo Spielstände erscheinen, Erinnerungen einstellen, dann eine Tour durch das Fenster." },
      ]
    : [
        { title: "Three places, one glance", desc: "The menu bar holds the score, the notch announces moments, and widgets keep the desktop current. The window is for detail." },
        { title: "Moments at the notch", desc: "A card grows sideways out of the camera housing, then dips: a drawing on one side, what happened on the other, who did it below. Each of the 44 kinds has its own animation, from a stumps-flying wicket to a chequered flag. They wait politely for other notch apps, such as Vorssaint, instead of fighting them." },
        { title: "Freshness you can see", desc: "Every score in play shows its age. LIVE needs a fresh score from a quick source. A slow one is marked DELAYED." },
        { title: "A welcome that teaches", desc: "Six steps: choose teams, choose how live, add keys, try where scores appear on a drawing of a Mac, set reminders, then a tour of the window." },
      ];

  const architectureTiers = isDe
    ? [
        { tier: "Vier Targets in einem Swift-Paket", desc: "ScoreDeckCore enthält Modelle, Dienste und Aktualisierungsregeln, und dort liegen auch die Tests. ScoreDeckUI ist das gemeinsame Theme mit den Badges. App und Widget-Erweiterung bauen darauf auf. Es gibt kein Xcode-Projekt: Ein Skript baut, signiert und installiert die App samt Widget." },
        { tier: "Aktualisierungsregeln als reine Funktionen", desc: "Aus den gespeicherten Daten und der Uhrzeit liefert RefreshRules.due die anstehenden Aufgaben: welches Spiel gelesen wird, welche Tabelle veraltet ist. So lässt sich die Planung ohne Netzwerk testen." },
        { tier: "Live-Push mit Sicherheitsnetz", desc: "Live-Cricket, -Fußball und -Basketball kommen über eine WebSocket-Push-Verbindung. Wird sie still, übernehmen Abfragen alle 30 Sekunden, und andere Quellen springen ein, wenn ein Spiel fehlt." },
        { tier: "Ein Anfragebudget", desc: "Das Cricket-Kontingent wird auf die laufenden Spiele verteilt, 15 Anfragen bleiben in Reserve. Scorecards, die extra kosten würden, werden nie ohne Klick geladen." },
        { tier: "Widgets, die nie selbst laden", desc: "Das Widget in der Sandbox liest die gespeicherte Datei und die Bilder der App. Die App entscheidet, wann sich ein Neuzeichnen lohnt: sofort bei Toren, Wickets, Anstoß und Abpfiff, etwa einmal pro Minute während des Spiels und gar nicht, wenn nichts live ist." },
        { tier: "Opt-in für die Grauzonen", desc: "ESPNs Live-Feed ist inoffiziell, und seine Bedingungen erlauben keine automatisierte Nutzung. Deshalb ist er standardmäßig aus und wird erklärt, bevor jemand ihn einschaltet. Ohne ihn funktioniert alles, was ihn nicht braucht." },
      ]
    : [
        { tier: "Four targets in one Swift package", desc: "ScoreDeckCore holds models, services and refresh rules, and is where the tests are. ScoreDeckUI is the shared theme and badges. The app and the widget extension sit on top. There is no Xcode project: one script builds, signs and installs the app with its widget." },
        { tier: "Refresh rules as pure functions", desc: "Given saved data and the time, RefreshRules.due returns the jobs to run: which match to read, which table is stale. That makes the scheduling testable without a network." },
        { tier: "Live push, with a safety net", desc: "Live cricket, football and basketball come over a WebSocket push connection. If it goes quiet, timed reads every 30 seconds take over, and other sources step in if a match is missing." },
        { tier: "A request budget", desc: "The cricket allowance is spent on the matches that are on, with 15 requests kept in reserve. Scorecards that would cost extra are never fetched without a click." },
        { tier: "Widgets that never fetch", desc: "The sandboxed widget reads the app's saved file and pictures. The app decides when a redraw is worth asking for: at once for goals, wickets, starts and finishes, about once a minute during play, and not at all when nothing is live." },
        { tier: "Opt-in for the grey areas", desc: "ESPN's live feed is unofficial and its terms do not allow automated use, so it is off by default and explained before anyone turns it on. With it off, every feature that does not need it still works." },
      ];

  const challengeItems = isDe
    ? [
        { title: "Das Widget, das stehen blieb", desc: "Nach einem Update zeigte das Desktop-Widget ein sechs Stunden altes Spiel, während die Menüleiste es live hatte. Die Ursache lag in macOS: Es lässt den Hilfsprozess des Widgets weiterlaufen, nachdem die App ersetzt wurde, und lehnt dann alles ab, was der alte Prozess zeichnet, mit „Bundle version did not match“. Die Lösung beendet den alten Prozess nach einem Update. Bestätigt habe ich das bei einem Live-Spiel in den Widget-Logs des Systems: ein Neuzeichnen pro Minute, eines sofort zum Abpfiff, alle angenommen." },
        { title: "Falsche Bezeichnungen in echten Daten", desc: "Eine Cricket-Quelle beschriftet Innings mit beiden Teamnamen. Der Parser ermittelt die schlagende Mannschaft aus dem vorherigen Innings." },
        { title: "Anstoßzeiten, die noch nicht feststehen", desc: "Eine Fußballquelle markiert sie als Mitternacht UTC. ScoreDeck zeigt dann „Time TBC“ statt einer falschen Uhrzeit." },
        { title: "Benachrichtigungen aus einer Testkopie", desc: "macOS verweigerte die Benachrichtigungserlaubnis für Kopien, die aus einem temporären Ordner liefen, unabhängig von ihrer Signatur. Aus dem Programme-Ordner und aus einem Disk-Image funktioniert es, also laufen die Tests jetzt dort." },
      ]
    : [
        { title: "The widget that stopped", desc: "After an update the desktop widget showed a match six hours old while the menu bar had it live. The cause was in macOS: it keeps the widget's helper process running after the app is replaced, then refuses everything the old helper draws with \"Bundle version did not match\". The fix ends the old helper after an update. I confirmed it on a live match by reading the system's widget logs: a redraw every minute, one at once for full time, all accepted." },
        { title: "Wrong labels in real data", desc: "One cricket source labels innings with both team names. The parser works out the batting side from the previous innings." },
        { title: "Kick-off times that are not decided", desc: "One football source marks them as midnight UTC. ScoreDeck shows \"Time TBC\" instead of a wrong time." },
        { title: "Notifications from a test copy", desc: "macOS refused notification permission for copies run from a temporary folder, whatever their signature. It works from Applications and from a disk image, so tests now run there." },
      ];

  const lessonItems = isDe
    ? [
        "Kostenlose Dienste reichen aus, wenn die App ihre Limits respektiert. Ein Budget mit Reserve ist besser als Wiederholungsversuche.",
        "Die Plattform hat Regeln, die man erst im Einsatz trifft: Kontingente für Widget-Updates, Hilfsprozesse, die ein Update überleben, Berechtigungen, die davon abhängen, wo eine App liegt.",
        "Zu sagen, wie alt ein Spielstand ist, schafft mehr Vertrauen, als ihn live aussehen zu lassen.",
        "Die Bedingungen jedes Dienstes in klaren Worten ins README zu schreiben, gehört dazu, wenn man eine Open-Source-App veröffentlicht.",
      ]
    : [
        "Free services are enough when the app respects their limits. A budget with a reserve beats retrying.",
        "The platform has rules you only meet in use: widget redraw allowances, helper processes that outlive an update, permissions tied to where an app lives.",
        "Saying how old a score is builds more trust than making it look live.",
        "Writing the terms of each service into the README, in plain words, is part of shipping an open source app.",
      ];

  return (
    <ProjectDocumentationLayout
      title="ScoreDeck"
      tagline={s.tagline}
      description={s.description}
      status={s.status}
      developmentNote={s.devNote}
      technologies={technologies}
      metrics={s.metrics}
      stage="#5A3FC9"
      cover={<ProjectShot {...scoredeckShot(isDe)} eager />}
      showcase={<ScoreDeckShow isDe={isDe} />}
      chapters={s.chapters}
      nextProject={{ label: "OnyxFlow", href: isDe ? "/de/projects/onyxflow" : "/projects/onyxflow" }}
      actions={
        <>
          <a href={SCOREDECK_DOWNLOAD} target="_blank" rel="noopener noreferrer" className="btn-tactile-primary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <Download size={15} /> <span>{isDe ? "FÜR MAC LADEN" : "DOWNLOAD FOR MAC"}</span>
          </a>
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="btn-tactile-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <GitHubIcon size={15} /> <span>{isDe ? "GITHUB-REPOSITORY" : "GITHUB REPOSITORY"}</span>
          </a>
          <a href={SCOREDECK_PAGE} target="_blank" rel="noopener noreferrer" className="btn-tactile-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <ArrowUpRight size={15} /> <span>{isDe ? "ZUR APP-SEITE" : "SEE THE APP PAGE"}</span>
          </a>
          <a href={`${REPO}/blob/main/docs/DESIGN.md`} target="_blank" rel="noopener noreferrer" className="btn-tactile-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <FileText size={15} /> <span>{isDe ? "DESIGN-NOTIZEN LESEN" : "READ THE DESIGN NOTES"}</span>
          </a>
        </>
      }
    >
      {/* 01 / OVERVIEW */}
      <section id="overview" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="01" label={isDe ? "ÜBERSICHT" : "OVERVIEW"} />
        <h2 style={h2Style}>{isDe ? "Was ScoreDeck ist" : "What ScoreDeck Is"}</h2>
        <p style={pStyle}>
          {isDe
            ? "ScoreDeck ist eine native Mac-App, um Cricket, Fußball, Basketball und Formel 1 zu verfolgen. Man wählt Nationalteams, Vereine, NBA-Teams, Ligen oder die Formel 1, und ScoreDeck zeigt deren Live-Spielstand in der Menüleiste, blendet große Momente an der Notch ein und füllt Desktop-Widgets in drei Größen. Ein Hauptfenster bietet Scorecards, Aufstellungen, Tabellen, Teamseiten, Wertungen und Nachrichten."
            : "ScoreDeck is a native Mac app for following cricket, football, basketball and Formula 1. You choose national sides, clubs, NBA teams, leagues or F1, and ScoreDeck shows their live score in the menu bar, opens big moments from the notch, and fills desktop widgets in three sizes. A main window has scorecards, line-ups, tables, team pages, standings and news."}
        </p>
        <p style={pStyle}>
          {isDe
            ? "Die App ist kostenlos und Open Source unter GPL-3.0. Sie hat kein Konto, keine Werbung, kein Tracking und keinen Server."
            : "It is free and open source under GPL-3.0. It has no account, ads or tracking, and no server."}
        </p>
      </section>

      {/* 02 / FEATURES */}
      <section id="features" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="02" label={isDe ? "FUNKTIONEN" : "FEATURES"} />
        <h2 style={h2Style}>{isDe ? "Was die App kann" : "What the App Does"}</h2>
        <div className="sd-feature-grid" style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
          {featureItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} style={{ border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", padding: "1.1rem 1.2rem" }}>
                <span aria-hidden="true" style={{ display: "inline-grid", placeItems: "center", width: 34, height: 34, border: "1px solid var(--border-primary)", background: "var(--bg-surface-subtle)", color: "var(--accent-primary)", boxShadow: "2px 2px 0 var(--shade)", marginBottom: "0.7rem" }}>
                  <Icon size={17} />
                </span>
                <div style={{ ...cardTitle, fontSize: "1.15rem" }}>{item.title}</div>
                <div style={cardText}>{item.desc}</div>
              </div>
            );
          })}
        </div>
        <h3 id="whats-new" style={{ ...cardTitle, fontSize: "1.5rem", margin: "2rem 0 0.4rem", scrollMarginTop: 100 }}>{isDe ? "Neu in 2.6" : "New in 2.6"}</h3>
        <p style={pStyle}>
          {isDe
            ? "Das Update vom 2. Januar 2027. ScoreDeck hält sich jetzt selbst aktuell. Ältere Versionen können das noch nicht, sie brauchen diese eine von Hand."
            : "Released on 2 January 2027. ScoreDeck now keeps itself up to date. Older versions cannot do that yet, so they need this one by hand."}
        </p>
        <div className="sd-feature-grid" style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
          {updateItems.map((item) => (
            <div key={item.title} style={{ border: "1px solid var(--border-primary)", background: "var(--bg-surface)", boxShadow: "var(--shadow-tactile-sm)" }}>
              <div style={{ padding: "1rem 1.2rem 1.2rem" }}>
                <div style={{ ...cardTitle, fontSize: "1.15rem" }}>{item.title}</div>
                <div style={cardText}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <Figure
          src={img("updates.png")}
          width={1080}
          height={430}
          alt={isDe ? "Der Bereich Updates in den Einstellungen: eine neuere Version mit einem Knopf zum Aktualisieren, zwei Schalter und ein Link zu GitHub." : "The Updates part of Settings: a newer version with a button to update and restart, two switches, and a link to GitHub."}
          caption={isDe ? "Der neue Bereich in den Einstellungen. Version 2.7.0 ist ein Beispiel." : "The new part of Settings. Version 2.7.0 is an example."}
        />
        <h3 style={{ ...cardTitle, fontSize: "1.5rem", margin: "2rem 0 0.4rem" }}>{isDe ? "Aus 2.5" : "From 2.5"}</h3>
        <p style={pStyle}>
          {isDe
            ? "Vom 29. Dezember 2026. Basketball und Aufstellungen mit Fotos kamen in 2.3, die Seiten für Formel-1-Teams in 2.4."
            : "Released on 29 December 2026. Basketball and line-ups with photos came in 2.3, and pages for Formula 1 teams in 2.4."}
        </p>
        <div className="sd-feature-grid" style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
          {newsItems.map((item) => (
            <div key={item.title} style={{ border: "1px solid var(--border-primary)", background: "var(--bg-surface)", boxShadow: "var(--shadow-tactile-sm)" }}>
              <div style={{ padding: "1rem 1.2rem 1.2rem" }}>
                <div style={{ ...cardTitle, fontSize: "1.15rem" }}>{item.title}</div>
                <div style={cardText}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <Figure
          src={img("widget-styles.webp")}
          width={1464}
          height={1138}
          alt={isDe ? "Die vier Widget-Stile nebeneinander: Default, Classic, Retro und Minimal." : "The four widget styles side by side: Default, Classic, Retro and Minimal."}
          caption={isDe ? "Vier Stile, hier bei Nacht. Jede Kopie behält ihren eigenen." : "Four styles, seen here at night. Each copy keeps its own."}
        />
        <a
          href={SCOREDECK_PAGE}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", border: "1px solid var(--border-primary)", background: "var(--bg-surface-subtle)", boxShadow: "var(--shadow-tactile-sm)", padding: "1rem 1.25rem", fontSize: "0.82rem", color: "var(--ink-primary)", textDecoration: "none" }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <Sparkles size={14} style={{ flex: "none", color: "var(--accent-primary)" }} aria-hidden="true" />
            {isDe ? "Probier die Notch selbst aus, auf der App-Seite." : "Try the notch yourself on the app page."}
          </span>
          <span style={{ color: "var(--accent-primary)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
            prashantsinha.dev/apps/score-deck <ArrowUpRight size={14} aria-hidden="true" />
          </span>
        </a>
      </section>

      {/* 02 / PROBLEM */}
      <section id="problem" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="03" label={isDe ? "PROBLEMSTELLUNG" : "PROBLEM"} />
        <h2 style={h2Style}>{isDe ? "Der Spielstand, ohne Browser" : "The Score, Without a Browser"}</h2>
        <p style={pStyle}>
          {isDe
            ? "Sport-Apps auf dem Mac sind entweder ein Browser-Tab oder ein kostenpflichtiger Dienst. Ich wollte drei Dinge, die sie mir nicht zusammen boten: den Spielstand immer im Blick ohne Klick, einen Hinweis, wenn etwas Großes passiert, und nur die Teams, die mich interessieren."
            : "Score apps on the Mac are either a browser tab or a paid service. I wanted three things they did not give me together: the score always in sight without a click, a nudge when something big happens, and only the teams I care about."}
        </p>
        <p style={pStyle}>{isDe ? "Die Rahmenbedingungen machten es interessant:" : "The constraints made it interesting:"}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {constraints.map((item) => (
            <div key={item.title} style={{ border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", padding: "1.25rem" }}>
              <div style={cardTitle}>{item.title}</div>
              <div style={cardText}>{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 03 / DESIGN */}
      <section id="design" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="04" label="DESIGN" />
        <h2 style={h2Style}>{isDe ? "Gestaltet für einen Blick" : "Designed for a Glance"}</h2>
        <div className="sd-design-grid" style={{ display: "grid", gap: "1rem", marginBottom: "1.75rem" }}>
          {designItems.map((item, i) => (
            <div key={item.title} style={{ border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", padding: "1rem 1.25rem" }}>
              <div className="font-mono" style={{ fontSize: "0.72rem", color: "var(--accent-primary)", fontWeight: 700 }}>{`0${i + 1}`}</div>
              <div style={{ ...cardTitle, fontSize: "1.2rem", margin: "0.2rem 0" }}>{item.title}</div>
              <div style={cardText}>{item.desc}</div>
            </div>
          ))}
        </div>
        <Figure
          src={img("notch.gif")}
          width={1140}
          height={117}
          gif
          alt={isDe ? "Momente öffnen sich aus der Notch: ein Wicket, ein Tor und ein Rennstart." : "Moments opening from the notch: a wicket, a goal and a race start."}
          caption={isDe ? "Momente an der Notch, aufgenommen in der App." : "Moments at the notch, recorded in the app."}
        />
        <div className="sd-pair" style={{ display: "grid", gap: "1.25rem", alignItems: "start" }}>
          <Figure
            src={img("widgets-dark.png")}
            width={1720}
            height={896}
            alt={isDe ? "Desktop-Widgets in drei Größen." : "Desktop widgets in three sizes."}
            caption={isDe ? "Widgets in drei Größen, jedes mit eigenem Sport, Team oder eigener Liga." : "Widgets in three sizes, each with its own sport, team or league."}
          />
          <Figure
            src={img("menubar-dark.png")}
            width={720}
            height={1054}
            alt={isDe ? "Das Menüleisten-Panel mit laufenden und kommenden Spielen." : "The menu bar panel with the matches that are on and what comes next."}
            caption={isDe ? "Ein Klick auf die Menüleiste: alles, was läuft, und was als Nächstes kommt." : "One click on the menu bar: everything that is on, and what comes next."}
          />
        </div>
        <Figure
          src={img("welcome.gif")}
          width={1221}
          height={1300}
          gif
          alt={isDe ? "Die sechs Schritte des Willkommens." : "The six steps of the welcome."}
          caption={isDe ? "Das Willkommen in sechs Schritten, von der Teamwahl bis zur Tour." : "The six-step welcome, from choosing teams to the tour."}
        />
      </section>

      {/* 04 / ARCHITECTURE */}
      <section id="architecture" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="05" label={isDe ? "ARCHITEKTUR" : "ARCHITECTURE"} />
        <h2 style={h2Style}>{isDe ? "Ein Paket, klare Regeln" : "One Package, Clear Rules"}</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {architectureTiers.map((tItem) => (
            <div key={tItem.tier} style={{ padding: "1rem 1.25rem", background: "var(--bg-surface-subtle)", border: "1px solid var(--border-subtle)", borderLeft: "4px solid var(--accent-primary)" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 400, letterSpacing: "0.03em", color: "var(--ink-primary)" }}>{tItem.tier}</div>
              <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.84rem", color: "var(--ink-secondary)", marginTop: "0.2rem", lineHeight: 1.6 }}>{tItem.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 05 / TESTING */}
      <section id="testing" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="06" label={isDe ? "TESTS" : "TESTING"} />
        <h2 style={h2Style}>{isDe ? "254 Tests vor jedem Release" : "254 Tests Before Every Release"}</h2>
        <p style={pStyle}>
          {isDe
            ? "254 Tests mit Swift Testing, die vor jedem Release laufen. Sie decken die Parser für jeden Dienst ab, Aktualisierungsregeln und Budgets, welche Momente eine Änderung des Spielstands auslöst, Widget-Zeitleisten und Aktualität sowie die Auswahl der verfolgten Teams. Die Testdaten haben die Form der echten Antworten jedes Dienstes, mit erfundenen Spielern und Schlagzeilen, sodass die Tests nie das Netzwerk berühren."
            : "254 tests in Swift Testing, run before every release. They cover the parsers for each service, refresh rules and budgets, which moments a change in score sets off, widget timelines and freshness, and the follow choices. The test data has the shape of each service's real answers, with invented players and headlines, so the tests never touch the network."}
        </p>
        <div className="font-mono" style={{ background: "var(--bg-surface-subtle)", border: "1px solid var(--border-primary)", padding: "1.25rem", fontSize: "0.82rem", lineHeight: 1.75 }}>
          <div style={{ color: "var(--accent-primary)", fontWeight: 700, marginBottom: "0.4rem" }}>{isDe ? "RELEASE-SKRIPT:" : "RELEASE SCRIPT:"}</div>
          <div>{isDe ? "1. führt alle 254 Tests aus" : "1. runs all 254 tests"}</div>
          <div>{isDe ? "2. baut eine Kopie ohne persönliches Zertifikat" : "2. builds a copy signed without any personal certificate"}</div>
          <div>{isDe ? "3. bricht ab, wenn die App einen Home-Ordner-Pfad oder eine E-Mail-Adresse enthält" : "3. stops if the app contains a home folder path or an email address"}</div>
        </div>
      </section>

      {/* 06 / CHALLENGES */}
      <section id="challenges" style={{ scrollMarginTop: 100, marginBottom: "3.5rem" }}>
        <SectionLabel number="07" label={isDe ? "HERAUSFORDERUNGEN" : "CHALLENGES"} />
        <h2 style={h2Style}>{isDe ? "Was nur im Einsatz auffiel" : "What Only Showed Up in Use"}</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {challengeItems.map((item, i) => (
            <div key={item.title} style={{ border: "1px solid var(--border-primary)", background: "var(--bg-surface)", padding: "1.25rem 1.5rem", boxShadow: i === 0 ? "var(--shadow-tactile-sm)" : undefined }}>
              <div style={cardTitle}>{item.title}</div>
              <div style={cardText}>{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 07 / LESSONS */}
      <section id="lessons" style={{ scrollMarginTop: 100, marginBottom: "2rem" }}>
        <SectionLabel number="08" label={isDe ? "ERKENNTNISSE" : "WHAT I LEARNED"} />
        <h2 style={h2Style}>{isDe ? "Zentrale Erkenntnisse" : "Takeaways"}</h2>
        <div style={{ border: "1px solid var(--border-primary)", background: "var(--bg-surface)", padding: "1.75rem", boxShadow: "var(--shadow-tactile-sm)" }}>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {lessonItems.map((lesson) => (
              <li key={lesson} style={{ fontFamily: "var(--font-sans)", fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.65, display: "flex", gap: "0.75rem" }}>
                <span style={{ color: "var(--accent-primary)", fontWeight: 700 }}>•</span>
                <span>{lesson}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <style suppressHydrationWarning>{`
        .sd-design-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .sd-feature-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        @media (max-width: 1100px) {
          .sd-feature-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        .sd-pair { grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr); }
        @media (max-width: 900px) {
          .sd-design-grid { grid-template-columns: 1fr; }
          .sd-feature-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .sd-pair { grid-template-columns: 1fr; }
          .sd-pair figure:last-child { max-width: 320px; margin-inline: auto; }
        }
      `}</style>
    </ProjectDocumentationLayout>
  );
}
