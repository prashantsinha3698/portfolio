/**
 * Every page of the site once: its address, its title and description in both languages, and the day its content last
 * changed. The pages' own tags, the sitemap and the link previews are made from this list. Change `updated` when a page's
 * content changes: search engines ignore dates that move with every deploy.
 */
export const pages = {
  home: {
    path: "",
    updated: "2026-12-29",
    en: { title: "Prashant Sinha | Salesforce Developer", description: "Prashant Sinha is a Salesforce Developer based in Raipur, India. Experience with Salesforce development, automation, integrations and software projects." },
    de: { title: "Prashant Sinha | Salesforce-Entwickler & Software Engineer", description: "Prashant Sinha ist Salesforce-Entwickler aus Raipur, Indien. Erfahrung mit Salesforce-Integrationen, Automatisierung und eigenen Softwareprojekten." },
  },
  projects: {
    path: "/projects",
    updated: "2026-12-29",
    en: { title: "Projects", description: "Personal software projects built by Prashant Sinha to explore market data, numerical optimization, system architecture and native apps." },
    de: { title: "Projekte", description: "Eigenständige Softwareprojekte von Prashant Sinha zur Erforschung von Marktdaten, numerischer Optimierung, Systemarchitektur und nativen Apps." },
  },
  scoredeck: {
    path: "/projects/scoredeck",
    updated: "2026-12-29",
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
    updated: "2026-12-29",
    en: { title: "Experience", description: "Prashant Sinha worked on Salesforce at Tata Consultancy Services from 2020 to 2022: development, automation and enterprise integrations." },
    de: { title: "Berufserfahrung", description: "Prashant Sinha arbeitete von 2020 bis 2022 bei Tata Consultancy Services an Salesforce: Entwicklung, Automatisierung und Enterprise-Integrationen." },
  },
  skills: {
    path: "/skills",
    updated: "2026-12-29",
    en: { title: "Skills & Certifications", description: "What Prashant Sinha works with: Salesforce (Apex, Flows, SOQL), integrations and Python. Salesforce Certified Administrator and Trailhead Ranger." },
    de: { title: "Fähigkeiten & Zertifizierungen", description: "Womit Prashant Sinha arbeitet: Salesforce (Apex, Flows, SOQL), Integrationen und Python. Salesforce Certified Administrator und Trailhead Ranger." },
  },
  education: {
    path: "/education",
    updated: "2026-12-29",
    en: { title: "Education", description: "Prashant Sinha holds a Bachelor of Engineering in Electronics and Telecommunication (2015 to 2019). Lab coursework, training and certifications." },
    de: { title: "Studium & Qualifikationen", description: "Prashant Sinha hat einen Bachelor of Engineering in Elektronik und Telekommunikation (2015 bis 2019). Laborpraktika, Trainings und Zertifizierungen." },
  },
  about: {
    path: "/about",
    updated: "2026-12-29",
    en: { title: "About", description: "Who Prashant Sinha is: a Salesforce developer from Raipur, India. His time at TCS, his own businesses, and the software he builds now." },
    de: { title: "Über mich", description: "Wer Prashant Sinha ist: Salesforce-Entwickler aus Raipur, Indien. Seine Zeit bei TCS, eigene Unternehmen und die Software, die er heute baut." },
  },
  contact: {
    path: "/contact",
    updated: "2026-12-28",
    en: { title: "Contact", description: "Write Prashant Sinha a letter about a role, a project or his work. It opens in your own email app." },
    de: { title: "Kontakt", description: "Schreiben Sie Prashant Sinha einen Brief über eine Stelle, ein Projekt oder seine Arbeit. Er öffnet sich in Ihrem eigenen E-Mail-Programm." },
  },
} as const;

export type PageId = keyof typeof pages;
