import { getLocalizedPath, getTranslation, type Locale, type Translations } from "@/locales";
import { profile } from "@/data/profile";

/* ------------------------------------------------------------------
   Output model. Plain data, so the terminal can render it however it
   likes and the answers can be checked without a browser.
   ------------------------------------------------------------------ */

export type Tone = "accent" | "green" | "muted" | "bold" | "yellow";
export type Seg =
  | string
  | { text: string; tone?: Tone; href?: string; cmd?: string; external?: boolean };
export type LineKind = "head" | "muted" | "ok" | "err" | "indent" | "gap" | "echo" | "kv";
export interface Line {
  kind?: LineKind;
  segs: Seg[];
}

export type Action =
  | { type: "clear" }
  | { type: "close" }
  | { type: "navigate"; href: string }
  | { type: "brew" };

export interface Result {
  lines: Line[];
  action?: Action;
}

/* ------------------------------------------------------------------
   Small builders
   ------------------------------------------------------------------ */

const line = (...segs: Seg[]): Line => ({ segs });
const head = (text: string): Line => ({ kind: "head", segs: [text] });
const muted = (...segs: Seg[]): Line => ({ kind: "muted", segs });
const indent = (...segs: Seg[]): Line => ({ kind: "indent", segs });
const gap: Line = { kind: "gap", segs: [] };
const ok = (...segs: Seg[]): Line => ({ kind: "ok", segs });
const err = (...segs: Seg[]): Line => ({ kind: "err", segs });
const cmd = (name: string, text = name): Seg => ({ text, cmd: name });
const link = (text: string, href: string): Seg => ({ text, href, external: /^(https?:|mailto:)/.test(href) });
const accent = (text: string): Seg => ({ text, tone: "accent" });
const green = (text: string): Seg => ({ text, tone: "green" });
const bold = (text: string): Seg => ({ text, tone: "bold" });
const dim = (text: string): Seg => ({ text, tone: "muted" });

const kv = (label: string, value: Seg | Seg[]): Line => ({
  kind: "kv",
  segs: [dim(`${label.padEnd(12, " ")} `), ...(Array.isArray(value) ? value : [value])],
});

/* ------------------------------------------------------------------
   Words for the terminal's own chrome. The facts come from the site's
   translation files; only these labels live here.
   ------------------------------------------------------------------ */

const UI = {
  en: {
    help: "Commands",
    helpHint: "Click a command, press Tab to complete, ↑/↓ for history. You can also just ask, e.g. \"what certifications do you have?\"",
    fun: "There are a few hidden commands too.",
    notFound: "command not found",
    didYouMean: "Did you mean",
    tryHelp: "Type help to see everything I can answer.",
    runningFor: "Sounds like",
    more: "More",
    role: "Role",
    based: "Based in",
    experience: "Experience",
    building: "Building",
    stack: "Stack",
    status: "Status",
    period: "Period",
    account: "Account",
    region: "Region",
    highlights: "Highlights",
    degree: "Degree",
    college: "College",
    university: "University",
    grade: "Grade",
    credits: "Credits",
    labs: "Labs",
    email: "Email",
    location: "Location",
    profiles: "Profiles",
    resume: "Resume",
    download: "Download PDF",
    filterSkills: "Filter by area or search a skill:",
    noSkill: (q: string) => `"${q}" isn't listed on the portfolio. Worth asking me directly:`,
    offTopic: "I only know what's on this portfolio, and that isn't on it. Ask me directly:",
    storyYear: (y: string) => `What I was doing in ${y}:`,
    noYear: (y: string) => `Nothing on the timeline for ${y}.`,
    skillFound: (n: number) => `${n} match${n === 1 ? "" : "es"}:`,
    labsHint: "Try labs --top for A+ labs only, or labs vlsi to search.",
    noLab: (q: string) => `No lab matching "${q}".`,
    topLabs: (n: number) => `${n} labs graded A+:`,
    allLabs: (n: number) => `${n} lab courses across 8 semesters:`,
    openHint: "Open one with",
    navigating: (p: string) => `Opening ${p} …`,
    noPage: (p: string) => `cd: no such page: ${p}`,
    pages: "Pages",
    langSwitch: "Switching to English …",
    langSame: "Already in English. Try lang de.",
    langUsage: "Usage: lang en | lang de",
    hireLead: "Yes, I'm looking.",
    hireNext: "Best way to reach me:",
    welcome1: "Welcome. I'm a small terminal that knows Prashant's portfolio.",
    welcome2: "Type help, click a command below, or just ask a question.",
    lastLogin: "Last login",
    brewing: "Brewing",
    brewed: "Done. One flat white, on the house (it's virtual).",
    coffeeLead: "In 2025 I ran a SUTO Cafe outlet in Raipur, so I take this command seriously.",
    sudoNo: "Nice try. This incident will be reported (to nobody).",
    sudoHire: "Permission granted. Here's how to hire me:",
    rm: "Refusing to delete the portfolio. It took a while.",
    vim: "You're in vim now. Just kidding: type exit to close the terminal.",
    cat: "Binary file. Here's a link instead:",
    history: "No commands yet.",
    whoamiVisitor: "You're a visitor. I'm",
    storyHint: "The full story, with what each chapter taught me, is on",
  },
  de: {
    help: "Befehle",
    helpHint: "Befehl anklicken, Tab zum Vervollständigen, ↑/↓ für den Verlauf. Oder einfach fragen, z. B. \"welche Zertifikate hast du?\"",
    fun: "Es gibt auch ein paar versteckte Befehle.",
    notFound: "Befehl nicht gefunden",
    didYouMean: "Meintest du",
    tryHelp: "Tippe help für alles, was ich beantworten kann.",
    runningFor: "Klingt nach",
    more: "Mehr",
    role: "Rolle",
    based: "Standort",
    experience: "Erfahrung",
    building: "Aktuelles Projekt",
    stack: "Stack",
    status: "Status",
    period: "Zeitraum",
    account: "Kunde",
    region: "Region",
    highlights: "Schwerpunkte",
    degree: "Abschluss",
    college: "Hochschule",
    university: "Universität",
    grade: "Note",
    credits: "Credits",
    labs: "Labore",
    email: "E-Mail",
    location: "Standort",
    profiles: "Profile",
    resume: "Lebenslauf",
    download: "PDF herunterladen",
    filterSkills: "Nach Bereich filtern oder eine Fähigkeit suchen:",
    noSkill: (q: string) => `"${q}" steht nicht im Portfolio. Frag mich am besten direkt:`,
    offTopic: "Ich kenne nur, was in diesem Portfolio steht, und das gehört nicht dazu. Frag mich direkt:",
    storyYear: (y: string) => `Was ich ${y} gemacht habe:`,
    noYear: (y: string) => `Für ${y} steht nichts in der Zeitleiste.`,
    skillFound: (n: number) => `${n} Treffer:`,
    labsHint: "labs --top zeigt nur A+-Labore, labs vlsi sucht.",
    noLab: (q: string) => `Kein Labor zu "${q}".`,
    topLabs: (n: number) => `${n} Labore mit A+:`,
    allLabs: (n: number) => `${n} Laborkurse über 8 Semester:`,
    openHint: "Öffnen mit",
    navigating: (p: string) => `Öffne ${p} …`,
    noPage: (p: string) => `cd: Seite nicht gefunden: ${p}`,
    pages: "Seiten",
    langSwitch: "Wechsle auf Deutsch …",
    langSame: "Schon auf Deutsch. Versuch lang en.",
    langUsage: "Verwendung: lang en | lang de",
    hireLead: "Ja, ich suche.",
    hireNext: "So erreichst du mich am besten:",
    welcome1: "Willkommen. Ich bin ein kleines Terminal, das Prashants Portfolio kennt.",
    welcome2: "Tippe help, klicke unten einen Befehl an oder stell einfach eine Frage.",
    lastLogin: "Letzter Login",
    brewing: "Brühe",
    brewed: "Fertig. Ein Flat White aufs Haus (virtuell).",
    coffeeLead: "2025 habe ich eine SUTO-Cafe-Filiale in Raipur geführt, daher nehme ich diesen Befehl ernst.",
    sudoNo: "Netter Versuch. Dieser Vorfall wird gemeldet (an niemanden).",
    sudoHire: "Zugriff gewährt. So kannst du mich einstellen:",
    rm: "Ich lösche das Portfolio nicht. Das hat eine Weile gedauert.",
    vim: "Du bist jetzt in vim. Spaß: tippe exit, um das Terminal zu schließen.",
    cat: "Binärdatei. Hier ist stattdessen ein Link:",
    history: "Noch keine Befehle.",
    whoamiVisitor: "Du bist Besucher. Ich bin",
    storyHint: "Die ganze Geschichte, mit den Lektionen aus jedem Kapitel, steht auf",
  },
} as const;

/* ------------------------------------------------------------------
   Commands
   ------------------------------------------------------------------ */

interface Ctx {
  t: Translations;
  ui: (typeof UI)[Locale];
  locale: Locale;
  path: (p: string) => string;
  history: string[];
}

interface Command {
  name: string;
  aliases?: string[];
  /** Shown in help. Missing means hidden. */
  summary?: { en: string; de: string };
  /** Words that point a typed question at this command. */
  keywords?: string[];
  /** Tab completion for the first argument. */
  args?: string[];
  run: (args: string[], ctx: Ctx) => Result;
}

const PAGES: Record<string, string> = {
  home: "/",
  projects: "/projects",
  experience: "/experience",
  skills: "/skills",
  education: "/education",
  about: "/about",
  contact: "/contact",
  onyxflow: "/projects/onyxflow",
  quantfolio: "/projects/quantfolio",
  scoredeck: "/projects/scoredeck",
};

const PROJECTS = {
  onyxflow: { docs: "/projects/onyxflow", repo: null as string | null, live: null as string | null },
  quantfolio: {
    docs: "/projects/quantfolio",
    repo: "https://github.com/prashantsinha3698/quantfolio",
    live: "https://quantfolio-prashant-project.vercel.app/",
  },
  scoredeck: {
    docs: "/projects/scoredeck",
    repo: "https://github.com/prashantsinha3698/score-deck",
    live: "https://github.com/prashantsinha3698/score-deck/releases/download/v2.01.4/ScoreDeck-2.1.4.dmg",
  },
};

const PROJECT_NAMES: Record<keyof typeof PROJECTS, string> = { onyxflow: "OnyxFlow", quantfolio: "Quantfolio", scoredeck: "ScoreDeck" };

/** "2015–19", "2025–", "2018" → does the period include this year? */
function coversYear(period: string, year: number) {
  const m = period.match(/(\d{4})\s*[–-]?\s*(\d{2,4})?/);
  if (!m) return false;
  const from = Number(m[1]);
  const dash = /[–-]/.test(period);
  const to = m[2] ? Number(m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]) : dash ? 9999 : from;
  return year >= from && year <= to;
}

function shortHash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

const COMMANDS: Command[] = [
  {
    name: "help",
    aliases: ["?", "hilfe", "menu", "commands"],
    summary: { en: "everything I can answer", de: "alles, was ich beantworten kann" },
    keywords: ["help", "hilfe", "commands", "befehle"],
    run: (_a, { ui, locale }) => {
      const rows = COMMANDS.filter((c) => c.summary).map((c) =>
        line(cmd(c.name, c.name.padEnd(12, " ")), dim(c.summary![locale])),
      );
      return { lines: [head(ui.help), ...rows, gap, muted(ui.helpHint), muted(ui.fun)] };
    },
  },
  {
    name: "whoami",
    summary: { en: "the short version", de: "die Kurzfassung" },
    keywords: ["who", "wer", "yourself", "introduce", "summary", "overview", "name", "what do you do", "currently", "doing now", "right now", "role", "title", "position"],
    run: (_a, { t, ui }) => {
      const q = t.hero.quickFacts;
      return {
        lines: [
          line(dim(ui.whoamiVisitor + " "), bold("Prashant Sinha"), "."),
          gap,
          kv(ui.role, t.hero.typewriterPhrases.join(" · ")),
          kv(ui.experience, `${q.experienceValue.toLowerCase()} · ${q.experienceSub}`),
          kv(ui.based, `${q.baseValue} · ${q.baseSub}`),
          kv(ui.building, [accent(q.buildValue), ` · ${q.buildSub}`]),
          kv(ui.stack, `${q.stackValue} · ${q.stackSub}`),
          kv(ui.status, green(t.hero.statusBadge)),
          gap,
          muted(ui.more + ": ", cmd("about"), "  ", cmd("experience"), "  ", cmd("skills"), "  ", cmd("contact")),
        ],
      };
    },
  },
  {
    name: "about",
    summary: { en: "background in three paragraphs", de: "Hintergrund in drei Absätzen" },
    keywords: ["about", "background", "über", "hintergrund", "personal", "perspective", "story"],
    run: (_a, { t, ui, path }) => ({
      lines: [
        head(t.homeAbout.title),
        ...t.homeAbout.paragraphs.flatMap((p, i) => (i ? [gap, line(p)] : [line(p)])),
        gap,
        muted(ui.more + ": ", cmd("story"), "  ", link(t.nav.about + " →", path("/about"))),
      ],
    }),
  },
  {
    name: "interests",
    aliases: ["hobbies", "learning", "interessen"],
    summary: { en: "what I enjoy learning", de: "was ich gern lerne" },
    keywords: ["interest", "interests", "hobby", "hobbies", "enjoy", "free time", "spare time", "fun", "passion", "learning", "learn", "outside work", "macroeconomics", "interessen", "freizeit"],
    run: (_a, { t, ui }) => ({
      lines: [
        head(t.aboutPage.learningSection.title),
        ...t.aboutPage.learningSection.paragraphs.flatMap((p, i) => (i ? [gap, line(p)] : [line(p)])),
        gap,
        muted(ui.more + ": ", cmd("projects"), "  ", cmd("story")),
      ],
    }),
  },
  {
    name: "experience",
    aliases: ["exp", "work", "jobs", "erfahrung", "cv-work"],
    summary: { en: "roles at Tata Consultancy Services", de: "Rollen bei Tata Consultancy Services" },
    keywords: ["experience", "work", "job", "jobs", "tcs", "tata", "company", "employer", "worked", "career", "role", "roles", "erfahrung", "arbeit", "beruf", "avery", "dennison", "years"],
    run: (_a, { t, ui, path }) => {
      const roles = [t.experiencePage.role1, t.experiencePage.role2];
      const out: Line[] = [head(t.experiencePage.headerTitle)];
      roles.forEach((r, i) => {
        if (i) out.push(gap);
        out.push(line(accent(r.period), "  ", bold(r.roleTitle)));
        out.push(indent(`${r.company} · ${r.account} · ${r.region}`));
        out.push(indent(dim(r.roleContext)));
        r.deliverables.forEach((d) => out.push(indent("› ", d.title)));
      });
      out.push(gap, muted(ui.more + ": ", cmd("story"), "  ", link(t.nav.experience + " →", path("/experience"))));
      return { lines: out };
    },
  },
  {
    name: "story",
    aliases: ["timeline", "journey", "git-log", "geschichte"],
    summary: { en: "the whole path, 2015 to now", de: "der ganze Weg, 2015 bis heute" },
    keywords: ["story", "timeline", "journey", "path", "upsc", "civil", "cafe", "café", "coffee shop", "dropshipping", "tulipwell", "oldtownfunk", "gap", "break", "geschichte", "werdegang"],
    run: (args, { t, ui, path }) => {
      let chapters = [...t.aboutPage.timelineChapters].reverse();
      const years = args.filter((a) => /^20\d\d$/.test(a));
      if (years.length) {
        chapters = chapters.filter((c) => years.some((y) => coversYear(c.period, Number(y))));
        if (!chapters.length) return { lines: [line(ui.noYear(years.join(", "))), muted(cmd("story"))] };
      }
      return {
        lines: [
          years.length ? head(ui.storyYear(years.join(" & "))) : muted("$ git log --oneline"),
          ...chapters.map((c) => line(accent(shortHash(c.id)), " ", dim(`(${c.period})`.padEnd(10, " ")), " ", bold(c.title), dim(" · " + c.teaser))),
          gap,
          muted(ui.storyHint + " ", link(t.nav.about + " →", path("/about"))),
        ],
      };
    },
  },
  {
    name: "skills",
    aliases: ["stack", "tech", "fähigkeiten", "faehigkeiten"],
    summary: { en: "tech by area · skills python", de: "Technik nach Bereich · skills python" },
    keywords: ["skill", "skills", "stack", "tech", "technologies", "technology", "know", "languages", "tools", "apex", "lwc", "python", "javascript", "soql", "flow", "rest", "api", "apis", "integration", "azure", "git", "gearset", "fähigkeiten", "kenntnisse"],
    args: ["salesforce", "integration", "engineering", "tools", "systems"],
    run: (args, { t, ui, path }) => {
      const caps = t.skillsPage.capabilities;
      const q = args.join(" ").toLowerCase().trim();
      if (!q) {
        return {
          lines: [
            head(t.skillsPage.headerTitle),
            ...caps.flatMap((c) => [line(accent(c.title)), indent(c.skills.map((s) => s.name).join(" · "))]),
            gap,
            muted(ui.filterSkills + " ", ...caps.map((c) => cmd(`skills ${c.id}`, c.id)).flatMap((s) => [s, " "]), cmd("skills python")),
          ],
        };
      }
      const area = caps.find((c) => c.id === q || c.title.toLowerCase() === q || c.id.startsWith(q));
      if (area) {
        return {
          lines: [
            head(`${area.title} · ${area.description}`),
            ...area.skills.map((s) => line(s.hasDot ? green("● ") : dim("○ "), bold(s.name), dim(" · " + s.detail))),
            gap,
            muted(link(t.nav.skills + " →", path("/skills"))),
          ],
        };
      }
      const hits = caps.flatMap((c) =>
        c.skills.filter((s) => `${s.name} ${s.detail}`.toLowerCase().includes(q)).map((s) => ({ s, c })),
      );
      if (!hits.length) return { lines: [line(ui.noSkill(q)), muted(cmd("contact"), "  ", cmd("skills"))] };
      return {
        lines: [
          ok(ui.skillFound(hits.length)),
          ...hits.map(({ s, c }) => line(green("✓ "), bold(s.name), dim(` · ${s.detail} · ${c.title}`))),
        ],
      };
    },
  },
  {
    name: "projects",
    aliases: ["ls-projects", "projekte", "work-samples"],
    summary: { en: "ScoreDeck, OnyxFlow and Quantfolio", de: "ScoreDeck, OnyxFlow und Quantfolio" },
    keywords: ["project", "projects", "built", "build", "building", "side", "portfolio", "onyxflow", "quantfolio", "scoredeck", "trading", "app", "apps", "mac", "macos", "swift", "projekt", "projekte"],
    run: (_a, { t, ui }) => {
      const p = t.homeProjects;
      return {
        lines: [
          head(p.title),
          line(accent("scoredeck   "), bold(p.scoredeck.tagline)),
          indent(dim(p.scoredeck.categoryTag)),
          line(accent("onyxflow    "), bold(p.onyxflow.tagline)),
          indent(dim(p.onyxflow.categoryTag)),
          line(accent("quantfolio  "), bold(p.quantfolio.tagline)),
          indent(dim(p.quantfolio.categoryTag)),
          gap,
          muted(ui.openHint + " ", cmd("open scoredeck"), "  ", cmd("open onyxflow"), "  ", cmd("open quantfolio")),
        ],
      };
    },
  },
  {
    name: "open",
    summary: { en: "details of a project · open onyxflow", de: "Projektdetails · open onyxflow" },
    args: ["scoredeck", "onyxflow", "quantfolio"],
    run: (args, { t, ui, path }) => {
      const key = (args[0] ?? "").toLowerCase() as keyof typeof PROJECTS;
      if (!(key in PROJECTS)) {
        return { lines: [muted(ui.openHint + " ", cmd("open scoredeck"), "  ", cmd("open onyxflow"), "  ", cmd("open quantfolio"))] };
      }
      const p = t.homeProjects[key];
      const meta = PROJECTS[key];
      const links: Seg[] = [link("docs →", path(meta.docs))];
      if (meta.live) links.push("  ", link(key === "scoredeck" ? "download ↗" : "live demo ↗", meta.live));
      if (meta.repo) links.push("  ", link("github ↗", meta.repo));
      return {
        lines: [
          head(`${PROJECT_NAMES[key]} · ${p.categoryTag}`),
          line(p.description),
          gap,
          ...[p.bullet1, p.bullet2, p.bullet3, p.bullet4].map((b) => indent("› ", b)),
          gap,
          line(accent(p.metric1Val), dim(` ${p.metric1Label}   `), accent(p.metric2Val), dim(` ${p.metric2Label}`)),
          gap,
          muted(...links),
        ],
      };
    },
  },
  {
    name: "education",
    aliases: ["edu", "degree", "bildung", "studium"],
    summary: { en: "degree, grades and college", de: "Abschluss, Noten und Hochschule" },
    keywords: ["education", "degree", "college", "university", "study", "studied", "cgpa", "gpa", "grade", "grades", "marks", "engineering", "graduate", "graduated", "graduation", "b.e", "bachelor", "qualification", "academic", "transcript", "ects", "bildung", "abschluss", "studium", "hochschule", "note"],
    run: (_a, { t, ui, path }) => {
      const d = t.educationPage.degreeSummary;
      return {
        lines: [
          head(t.homeEducation.title),
          kv(ui.degree, bold(d.degreeName)),
          kv(ui.college, d.institution),
          kv(ui.university, d.university),
          kv(ui.period, d.period),
          kv(ui.grade, [accent(d.stats.cgpaValue), dim(` · ${d.stats.cgpaSub} · ${d.stats.germanScaleLabel.toLowerCase()} ${d.stats.germanScaleValue}`)]),
          kv(ui.credits, `${d.stats.totalCreditsValue} · ${d.stats.ectsValue}`),
          kv(ui.labs, t.homeEducation.stats.labsValue),
          gap,
          muted(ui.more + ": ", cmd("labs"), "  ", cmd("training"), "  ", cmd("certs"), "  ", link(t.nav.education + " →", path("/education"))),
        ],
      };
    },
  },
  {
    name: "labs",
    aliases: ["labor", "transcript"],
    summary: { en: "all 28 lab courses · labs --top", de: "alle 28 Laborkurse · labs --top" },
    keywords: ["lab", "labs", "laboratory", "practical", "practicals", "semester", "vlsi", "labor"],
    args: ["--top", "vlsi", "communication", "python", "c++"],
    run: (args, { t, ui, path }) => {
      const all = t.educationPage.labsSection.labs;
      const q = args.join(" ").toLowerCase().trim();
      const fmt = (l: (typeof all)[number]) =>
        line(dim(`S${l.semester}  `), (l.name.length > 44 ? l.name.slice(0, 43) + "…" : l.name).padEnd(45, " "), dim(l.marks.padStart(9, " ") + "  "), l.grade === "A+" ? green(l.grade) : l.grade);
      let list = all;
      let title = ui.allLabs(all.length);
      if (q === "--top" || q === "top" || q === "a+") {
        list = all.filter((l) => l.grade === "A+");
        title = ui.topLabs(list.length);
      } else if (q) {
        list = all.filter((l) => `${l.name} ${l.category} ${l.description}`.toLowerCase().includes(q));
        if (!list.length) return { lines: [line(ui.noLab(q)), muted(ui.labsHint)] };
        title = `${list.length} × "${q}":`;
      }
      return {
        lines: [head(title), ...list.map(fmt), gap, muted(q ? "" : ui.labsHint + " ", link(t.nav.education + " →", path("/education")))],
      };
    },
  },
  {
    name: "training",
    aliases: ["internships", "vocational", "praktikum"],
    summary: { en: "BSNL and RTTC industrial training", de: "Industrietrainings bei BSNL und RTTC" },
    keywords: ["training", "internship", "internships", "vocational", "bsnl", "rttc", "praktikum", "ausbildung"],
    run: (_a, { t }) => {
      const v = t.educationPage.vocationalSection;
      return {
        lines: [
          head(v.title),
          ...v.items.flatMap((i, n) => [...(n ? [gap] : []), line(bold(i.title)), indent(accent(i.organization)), indent(dim(i.period)), indent(i.description)]),
        ],
      };
    },
  },
  {
    name: "certs",
    aliases: ["certifications", "certificates", "certification", "achievements", "zertifikate"],
    summary: { en: "certifications and milestones", de: "Zertifikate und Meilensteine" },
    keywords: ["cert", "certs", "certified", "certification", "certifications", "certificate", "certificates", "credential", "credentials", "achievement", "achievements", "award", "awards", "admin", "administrator", "codewars", "trailhead", "badge", "badges", "zertifikat", "zertifikate", "zertifizierung", "zertifizierungen"],
    run: (_a, { t, ui, path }) => {
      const a = t.educationPage.achievementsSection;
      return {
        lines: [
          head(a.title),
          ...a.items.flatMap((i, n) => [...(n ? [gap] : []), line(green("✓ "), bold(i.title), dim(`  [${i.badge}]`)), indent(i.description)]),
          gap,
          muted(link("codewars ↗", profile.codewars), "  ", link(t.nav.education + " →", path("/education"))),
          muted(ui.more + ": ", cmd("education"), "  ", cmd("training")),
        ],
      };
    },
  },
  {
    name: "contact",
    aliases: ["email", "mail", "kontakt", "reach"],
    summary: { en: "email, location and time zone", de: "E-Mail, Standort und Zeitzone" },
    keywords: ["contact", "email", "mail", "reach", "phone", "message", "talk", "kontakt", "erreichen", "timezone", "zeitzone", "based", "located", "location", "live", "city", "india", "raipur", "wohnst", "standort"],
    run: (_a, { t, ui, path }) => ({
      lines: [
        head(t.homeContact.title),
        kv(ui.email, link(profile.email, `mailto:${profile.email}`)),
        kv(ui.location, t.homeContact.timezoneValue),
        kv(ui.status, green(t.homeContact.statusBadge)),
        gap,
        muted(ui.more + ": ", cmd("socials"), "  ", cmd("resume"), "  ", link(t.nav.contact + " →", path("/contact"))),
      ],
    }),
  },
  {
    name: "socials",
    aliases: ["links", "linkedin", "github", "profiles", "profile"],
    summary: { en: "LinkedIn, GitHub, Codewars", de: "LinkedIn, GitHub, Codewars" },
    keywords: ["social", "socials", "linkedin", "github", "codewars", "profiles", "links", "online"],
    run: () => ({
      lines: [
        kv("LinkedIn", link(profile.linkedin.replace("https://www.", ""), profile.linkedin)),
        kv("GitHub", link(profile.github.replace("https://", ""), profile.github)),
        kv("Codewars", link(profile.codewars.replace("https://www.", ""), profile.codewars)),
        kv("Writing", link("prashantsinha.dev", "https://prashantsinha.dev")),
      ],
    }),
  },
  {
    name: "resume",
    aliases: ["cv", "lebenslauf"],
    summary: { en: "download the PDF", de: "das PDF herunterladen" },
    keywords: ["resume", "résumé", "cv", "pdf", "lebenslauf"],
    run: (_a, { ui }) => ({ lines: [kv(ui.resume, link(ui.download + " ↗", profile.resumeUrl))] }),
  },
  {
    name: "hire",
    aliases: ["hire-me", "available", "einstellen"],
    summary: { en: "am I available?", de: "bin ich verfügbar?" },
    keywords: ["hire", "hiring", "available", "availability", "open", "looking", "job", "relocate", "relocation", "remote", "notice", "freelance", "contract", "verfügbar", "verfuegbar", "einstellen", "umzug"],
    run: (_a, ctx) => {
      const { t, ui } = ctx;
      return {
        lines: [
          ok(ui.hireLead + " " + t.homeContact.subtitle),
          line(dim(t.homeContact.timezoneValue)),
          gap,
          line(ui.hireNext),
          ...COMMAND_MAP.get("contact")!.run([], ctx).lines.slice(1, 2),
          muted(ui.more + ": ", cmd("resume"), "  ", cmd("socials")),
        ],
      };
    },
  },
  {
    name: "ls",
    aliases: ["pages", "dir"],
    summary: { en: "pages on this site · cd skills", de: "Seiten dieser Website · cd skills" },
    run: (_a, { ui }) => ({
      lines: [head(ui.pages), line(...Object.keys(PAGES).flatMap((p) => [cmd(`cd ${p}`, `${p}/`), "  "]))],
    }),
  },
  {
    name: "cd",
    args: Object.keys(PAGES),
    run: (args, { ui, path }) => {
      const key = (args[0] ?? "home").replace(/^[~/.]+|\/+$/g, "").toLowerCase() || "home";
      const target = PAGES[key] ?? (key === ".." ? "/" : undefined);
      if (!target) return { lines: [err(ui.noPage(key)), muted(cmd("ls"))] };
      const href = path(target);
      return { lines: [muted(ui.navigating(href))], action: { type: "navigate", href } };
    },
  },
  {
    name: "lang",
    aliases: ["language", "sprache"],
    summary: { en: "lang de / lang en", de: "lang de / lang en" },
    keywords: ["german", "deutsch", "english", "englisch", "language", "sprache"],
    args: ["de", "en"],
    run: (args, { locale }) => {
      const to = (args[0] ?? "").toLowerCase();
      if (to !== "de" && to !== "en") return { lines: [line(UI[locale].langUsage)] };
      if (to === locale) return { lines: [line(UI[locale].langSame)] };
      const href = getLocalizedPath(typeof window !== "undefined" ? window.location.pathname : "/", to);
      return { lines: [muted(UI[to].langSwitch)], action: { type: "navigate", href } };
    },
  },
  {
    name: "history",
    run: (_a, { history, ui }) => ({
      lines: history.length
        ? history.map((h, i) => line(dim(String(i + 1).padStart(3, " ") + "  "), cmd(h)))
        : [muted(ui.history)],
    }),
  },
  { name: "clear", aliases: ["cls"], run: () => ({ lines: [], action: { type: "clear" } }) },
  { name: "exit", aliases: ["quit", "close", ":q", ":wq", "logout"], run: () => ({ lines: [], action: { type: "close" } }) },

  /* ---------- hidden ---------- */
  {
    name: "coffee",
    aliases: ["brew", "kaffee", "chai"],
    keywords: ["coffee", "kaffee"],
    run: (_a, { ui }) => ({ lines: [line(ui.coffeeLead)], action: { type: "brew" } }),
  },
  {
    name: "sudo",
    run: (args, ctx) => {
      if (args.join(" ").replace(/\s+/g, "-") === "hire-me") {
        return { lines: [ok(ctx.ui.sudoHire), ...COMMAND_MAP.get("contact")!.run([], ctx).lines.slice(1, 2)] };
      }
      return { lines: [err(ctx.ui.sudoNo)] };
    },
  },
  { name: "rm", run: (_a, { ui }) => ({ lines: [err(ui.rm)] }) },
  { name: "vim", aliases: ["vi", "nano", "emacs"], run: (_a, { ui }) => ({ lines: [muted(ui.vim)] }) },
  {
    name: "cat",
    args: ["resume.pdf"],
    run: (args, { ui }) =>
      /resume|cv/.test(args.join(" "))
        ? { lines: [muted("%PDF-1.7 ����"), line(ui.cat + " ", link("resume.pdf ↗", profile.resumeUrl))] }
        : { lines: [err(`cat: ${args[0] ?? ""}: No such file`)] },
  },
  { name: "pwd", run: () => ({ lines: [line(typeof window !== "undefined" ? window.location.pathname : "/")] }) },
  {
    name: "date",
    run: (_a, { locale }) => ({
      lines: [line(new Date().toLocaleString(locale === "de" ? "de-DE" : "en-GB", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" }) + " IST")],
    }),
  },
  { name: "echo", run: (args) => ({ lines: [line(args.join(" "))] }) },
  {
    name: "git",
    args: ["log"],
    run: (args, ctx) =>
      args[0] === "log" ? COMMAND_MAP.get("story")!.run([], ctx) : { lines: [muted("usage: git log")] },
  },
];

const COMMAND_MAP = new Map<string, Command>();
for (const c of COMMANDS) {
  COMMAND_MAP.set(c.name, c);
  c.aliases?.forEach((a) => COMMAND_MAP.set(a, c));
}

/** Names offered by Tab completion and the help menu. */
export const COMMAND_NAMES = COMMANDS.map((c) => c.name);
export const QUICK_CHIPS = ["help", "whoami", "experience", "skills", "projects", "education", "certs", "contact"];

/* ------------------------------------------------------------------
   Matching a typed question to a command, without any AI:
   score each command by keyword hits, prefer longer/rarer words.
   ------------------------------------------------------------------ */

const STOP = new Set(
  "a an the is are was were do does did you your he his him i me my we what which who whom where when how why can could would should tell show list give about any some have has had of in on at for to with and or please pls hey hi hello ok okay so just like know prashant prashants sinha mr bitte du dein deine deinen hast hat ist sind was wie wo wer welche welcher welches zu mit und oder über ein eine der die das er sein".split(" "),
);

function words(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9äöüß+.#\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w));
}

function lev(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Skill names, so "do you know python" can become `skills python`. */
function skillTerms(t: Translations) {
  const terms = new Set<string>();
  t.skillsPage.capabilities.forEach((c) =>
    c.skills.forEach((s) =>
      s.name
        .toLowerCase()
        .split(/[\s&/,]+/)
        .filter((w) => w.length > 2 && !["and", "the", "classes", "version", "control"].includes(w))
        .forEach((w) => terms.add(w)),
    ),
  );
  ["apex", "lwc", "soql", "python", "javascript", "rest", "xml", "json", "git", "azure", "postman", "linux", "bash", "sqlite", "postgresql", "visualforce", "flow", "oauth", "gearset"].forEach((w) => terms.add(w));
  return terms;
}

export function guess(input: string, t: Translations): { name: string; args: string[] } | null {
  const ws = words(input); // may be empty for "what do you do"; phrase keywords still apply

  const project = ws.find((w) => w === "onyxflow" || w === "quantfolio" || w === "scoredeck");
  if (project) return { name: "open", args: [project] };

  const years = [...new Set(input.match(/\b20[12]\d\b/g) ?? [])];
  if (years.length) return { name: "story", args: years };

  // "do you know python / have you used apex" → skills <term>
  const skillQ = /\b(know|used|use|work(ed)? with|experience (in|with)|familiar|kannst|kennst|erfahrung mit)\b/i.test(input);
  const terms = skillTerms(t);
  const skill = ws.find((w) => terms.has(w));
  if (skill && (skillQ || ws.length <= 2)) return { name: "skills", args: [skill] };

  let best: { name: string; score: number } | null = null;
  for (const c of COMMANDS) {
    if (!c.keywords) continue;
    const lower = input.toLowerCase();
    let score = c.keywords.filter((k) => k.includes(" ") && lower.includes(k)).length * 3;
    for (const w of ws) {
      for (const k of c.keywords) {
        if (k.includes(" ")) continue;
        if (w === k) score += 2 + Math.min(k.length, 10) / 10;
        else if (w.length > 4 && k.length > 4 && lev(w, k) <= 1) score += 1.5;
        else if (w.length > 5 && k.startsWith(w.slice(0, 5)) && k.length > 5) score += 1;
      }
    }
    if (score > (best?.score ?? 0)) best = { name: c.name, score };
  }
  if (best && best.score >= 1.5) return { name: best.name, args: [] };
  if (skill) return { name: "skills", args: [skill] };
  return null;
}

/* ------------------------------------------------------------------
   Entry points
   ------------------------------------------------------------------ */

export function welcome(locale: Locale): Line[] {
  const ui = UI[locale];
  const when = new Date().toLocaleString(locale === "de" ? "de-DE" : "en-GB", {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
  return [
    muted(`${ui.lastLogin}: ${when} on ttys001`),
    line(bold(ui.welcome1)),
    line(ui.welcome2),
  ];
}

export function brewLines(locale: Locale, pct: number): Line {
  const ui = UI[locale];
  const n = Math.round(pct / 5);
  return pct >= 100
    ? ok("☕ " + ui.brewed)
    : line(dim(`${ui.brewing} [`), accent("█".repeat(n)), dim("░".repeat(20 - n) + `] ${pct}%`));
}

export function run(raw: string, locale: Locale, history: string[]): Result {
  const t = getTranslation(locale);
  const ui = UI[locale];
  const ctx: Ctx = { t, ui, locale, history, path: (p) => getLocalizedPath(p, locale) };
  const input = raw.trim();
  if (!input) return { lines: [] };

  // "rm -rf /" and friends: only the first word decides.
  const [first, ...rest] = input.split(/\s+/);
  const direct = COMMAND_MAP.get(first.toLowerCase());
  if (direct) return direct.run(rest, ctx);

  const g = guess(input, t);
  if (g) {
    const res = COMMAND_MAP.get(g.name)!.run(g.args, ctx);
    const shown = [g.name, ...g.args].join(" ");
    return { ...res, lines: [muted(`${ui.runningFor} `, cmd(shown), dim(" →")), ...res.lines] };
  }

  const f = first.toLowerCase();
  const close = COMMAND_NAMES.filter((n) => COMMAND_MAP.get(n)!.summary && lev(f, n) <= (f.length > 5 ? 2 : 1));
  if (close.length) {
    return {
      lines: [
        err(`zsh: ${ui.notFound}: ${first}`),
        muted(`${ui.didYouMean} `, ...close.flatMap((n, i) => (i ? [", ", cmd(n)] : [cmd(n)])), "?"),
      ],
    };
  }
  const helpHint = muted(ui.tryHelp.split("help")[0], cmd("help"), ui.tryHelp.split("help")[1] ?? "");
  if (input.includes(" ")) {
    return { lines: [line(ui.offTopic), muted(cmd("contact"), "  ", cmd("hire")), helpHint] };
  }
  return { lines: [err(`zsh: ${ui.notFound}: ${first}`), helpHint] };
}

/** Tab completion: complete the command, then its first argument. */
export function complete(input: string): string[] {
  const parts = input.replace(/^\s+/, "").split(/\s+/);
  if (parts.length <= 1) {
    const p = (parts[0] ?? "").toLowerCase();
    return COMMAND_NAMES.filter((n) => COMMAND_MAP.get(n)!.summary && n.startsWith(p));
  }
  const c = COMMAND_MAP.get(parts[0].toLowerCase());
  const p = (parts[1] ?? "").toLowerCase();
  return (c?.args ?? []).filter((a) => a.startsWith(p)).map((a) => `${parts[0]} ${a}`);
}
