/**
 * Every page of the site once: its address, its title and description in both languages, and the day its content last
 * changed. The pages' own tags, the sitemap and the link previews are made from this list. Change `updated` when a page's
 * content changes: search engines ignore dates that move with every deploy.
 */
export const pages = {
  home: {
    path: "",
    updated: "2026-12-28",
    en: { title: "Prashant Sinha | Salesforce Developer", description: "Prashant Sinha is a Salesforce Developer based in Raipur, India. Experience with Salesforce development, automation, integrations and software projects." },
    de: { title: "Prashant Sinha | Salesforce-Entwickler & Software Engineer", description: "Prashant Sinha ist Salesforce-Entwickler aus Raipur, Indien. Erfahrung mit Salesforce-Integrationen, Automatisierung und eigenen Softwareprojekten." },
  },
  projects: {
    path: "/projects",
    updated: "2026-12-28",
    en: { title: "Projects", description: "Personal software projects built by Prashant Sinha to explore market data, numerical optimization, system architecture and native apps." },
    de: { title: "Projekte", description: "Eigenständige Softwareprojekte von Prashant Sinha zur Erforschung von Marktdaten, numerischer Optimierung, Systemarchitektur und nativen Apps." },
  },
  scoredeck: {
    path: "/projects/scoredeck",
    updated: "2026-12-28",
    en: { title: "ScoreDeck Project Case Study", description: "Case study for ScoreDeck, a free, open source Mac scoreboard for cricket, football, basketball and Formula 1, built with SwiftUI and WidgetKit by Prashant Sinha." },
    de: { title: "ScoreDeck Fallstudie", description: "Fallstudie zu ScoreDeck, einer kostenlosen Open-Source-Anzeigetafel für Cricket, Fußball, Basketball und Formel 1 auf dem Mac, gebaut mit SwiftUI und WidgetKit." },
  },
  onyxflow: {
    path: "/projects/onyxflow",
    updated: "2026-12-28",
    en: { title: "OnyxFlow Project Case Study", description: "OnyxFlow is a crypto futures trading engine in development. See how it is built, pull the plug on a simulation, and read what is being tested." },
    de: { title: "OnyxFlow Fallstudie", description: "OnyxFlow ist eine Trading-Engine für Krypto-Futures in Entwicklung. So ist sie gebaut, so übersteht sie einen Stromausfall, und das wird gerade getestet." },
  },
  quantfolio: {
    path: "/projects/quantfolio",
    updated: "2026-12-28",
    en: { title: "Quantfolio Project Case Study", description: "Case study for Quantfolio, a portfolio risk analytics and numerical optimization platform built by Prashant Sinha." },
    de: { title: "Quantfolio Fallstudie", description: "Technische Fallstudie zu Quantfolio, einer Plattform für Portfoliorisiko-Analytik und numerische Optimierung von Prashant Sinha." },
  },
  experience: {
    path: "/experience",
    updated: "2026-12-28",
    en: { title: "Experience", description: "Professional Salesforce development, automation, and enterprise integration experience at Tata Consultancy Services." },
    de: { title: "Berufserfahrung", description: "Professionelle Erfahrung in Salesforce-Entwicklung, Automatisierung und Enterprise-Systemintegration bei Tata Consultancy Services." },
  },
  skills: {
    path: "/skills",
    updated: "2026-12-28",
    en: { title: "Skills & Certifications", description: "Enterprise Salesforce development, verified industry certifications, Trailhead Ranger platform rank, data integrations, and software engineering capabilities." },
    de: { title: "Fähigkeiten & Zertifizierungen", description: "Enterprise-Salesforce-Entwicklung, branchenweit verifizierte Zertifizierungen, Trailhead Ranger Rang, Datenintegrationen und Software-Engineering-Kompetenzen." },
  },
  education: {
    path: "/education",
    updated: "2026-12-28",
    en: { title: "Education", description: "Formal engineering foundation, complete transcript laboratory coursework, vocational technical training, certifications, and achievements." },
    de: { title: "Studium & Qualifikationen", description: "Ingenieurwissenschaftliches Studium, vollständiger Noten- und Laborpraktikaspiegel, berufliche Fachtrainings, Zertifizierungen und Meilensteine." },
  },
  about: {
    path: "/about",
    updated: "2026-12-28",
    en: { title: "About", description: "Personal background, operational experiments, engineering career at TCS, and how I approach building software." },
    de: { title: "Über mich", description: "Persönlicher Hintergrund, unternehmerische Experimente, Ingenieurlaufbahn bei TCS und meine Herangehensweise an Softwareentwicklung." },
  },
  contact: {
    path: "/contact",
    updated: "2026-12-28",
    en: { title: "Contact", description: "Write Prashant Sinha a letter about a role, a project or his work. It opens in your own email app." },
    de: { title: "Kontakt", description: "Schreiben Sie Prashant Sinha einen Brief über eine Stelle, ein Projekt oder seine Arbeit. Er öffnet sich in Ihrem eigenen E-Mail-Programm." },
  },
} as const;

export type PageId = keyof typeof pages;
