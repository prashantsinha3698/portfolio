<div align="center">

# Prashant Sinha: portfolio

My projects, work, skills and story, in English and German.<br>
Three of the project pages are scroll tours with live 3D scenes.

[![Version](https://img.shields.io/github/package-json/v/prashantsinha3698/portfolio?filename=portfolio%2Fpackage.json&label=version&color=c4391d)](portfolio/package.json)
[![Live site](https://img.shields.io/website?url=https%3A%2F%2Fportfolio.prashantsinha.dev&label=site&up_message=online&up_color=2f8f6b)](https://portfolio.prashantsinha.dev)
[![Next.js](https://img.shields.io/github/package-json/dependency-version/prashantsinha3698/portfolio/next?filename=portfolio%2Fpackage.json&label=Next.js&color=17151a)](https://nextjs.org)
[![License: MIT](https://img.shields.io/badge/code-MIT-f2c230)](LICENSE)

**[Open the site](https://portfolio.prashantsinha.dev)** &nbsp;|&nbsp; [Auf Deutsch](https://portfolio.prashantsinha.dev/de) &nbsp;|&nbsp; [Projects](https://portfolio.prashantsinha.dev/projects) &nbsp;|&nbsp; [Résumé (PDF)](https://portfolio.prashantsinha.dev/resume.pdf)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
  <img src="docs/images/home-light.webp" width="900" alt="The home page: the name in large pixel letters, a short introduction, a globe of small dots and a profile card.">
</picture>

</div>

## Contents

- [The project pages](#the-project-pages)
- [Ask the terminal](#ask-the-terminal)
- [Pages you can play with](#pages-you-can-play-with)
- [What else is in it](#what-else-is-in-it)
- [Built with](#built-with)
- [Run it yourself](#run-it-yourself)
- [Change the content](#change-the-content)
- [How the code is organised](#how-the-code-is-organised)
- [Publish it](#publish-it)
- [The other sites](#the-other-sites)
- [License](#license)

## The project pages

Each project opens with a scene that moves as you scroll. The full case study follows below it.

### ScoreDeck

A free Mac app that keeps live scores for cricket, football, basketball and Formula 1 in the menu bar, at the notch, in widgets and in a window. The tour opens a 3D MacBook and moves in on each of those places.

<img src="docs/images/scoredeck.gif" width="800" alt="Scrolling through the ScoreDeck page: a 3D MacBook opens, then the view moves to the notch, the widget and the window.">

[See the page](https://portfolio.prashantsinha.dev/projects/scoredeck) &nbsp;|&nbsp; [Get the app](https://prashantsinha.dev/apps/score-deck) &nbsp;|&nbsp; [Source code](https://github.com/prashantsinha3698/score-deck)

### OnyxFlow

A trading engine I am still building, and testing strategies with. It is not live and its code is not public yet. The page shows the idea behind it: pull the plug, start it again, and it finds its open order instead of sending it twice.

<img src="docs/images/onyxflow.gif" width="800" alt="The OnyxFlow demo: the engine runs, the plug is pulled, the market keeps moving, and after a restart the engine matches its saved order with the exchange.">

This is a simulation with invented prices and a simple demo rule. It is not OnyxFlow's dashboard, and it does not use its strategies.

[See the page](https://portfolio.prashantsinha.dev/projects/onyxflow)

### Quantfolio

A web app that measures the risk of a portfolio and works out better mixes of the same holdings. In the tour, a block of cubes falls into a chart. Each cube is one way to split the same money, and the line along the top is the best return for each level of risk.

<img src="docs/images/quantfolio.gif" width="800" alt="Scrolling through the Quantfolio page: a block of cubes falls into a chart of risk and return, a line is drawn along the edge, and the best balance is marked.">

[See the page](https://portfolio.prashantsinha.dev/projects/quantfolio) &nbsp;|&nbsp; [Try the app](https://quantfolio-prashant-project.vercel.app/) &nbsp;|&nbsp; [Source code](https://github.com/prashantsinha3698/quantfolio)

## Ask the terminal

The "Ask me" button opens a small terminal that knows what is on the site. Type a command or a plain question. It runs in the browser and matches words, so there is no AI service behind it and nothing you type is sent anywhere.

<img src="docs/images/terminal.gif" width="640" alt="The terminal answering the question: what certifications do you have? Then it brews a virtual coffee.">

Start with `help`. A few commands are hidden.

## Pages you can play with

The other pages show their content as things you can move. Scrolling is enough, and everything is also there as plain text.

<table>
  <tr>
    <td width="50%"><img src="docs/images/projects.webp" alt="The projects page: a red television on a desk, with one game cartridge for each project."></td>
    <td width="50%"><img src="docs/images/experience.webp" alt="The experience page: a parcel on a conveyor belt stops at a machine with a round gauge."></td>
  </tr>
  <tr>
    <td align="center"><b>Projects</b>: plug a project into the console</td>
    <td align="center"><b>Experience</b>: a parcel passes eight machines, one for each kind of work</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/about.webp" alt="The about page: a portrait made of small cubes."></td>
    <td width="50%"><img src="docs/images/skills.webp" alt="The skills page in the dark theme."></td>
  </tr>
  <tr>
    <td align="center"><b>About</b>: a portrait of cubes that turns into other things</td>
    <td align="center"><b>Skills</b>: a keyboard with a key for every skill</td>
  </tr>
</table>

**Education** is a circuit board with a chip for every lab course, and **Contact** is a letter that you stamp and seal. It opens in your own email app.

## What else is in it

| | |
| --- | --- |
| **Two languages** | Every page is in English and German, with its own address (`/projects` and `/de/projects`). |
| **Light and dark** | Two separately designed themes. The site remembers your choice. |
| **Less motion** | If your device asks for less motion, the 3D scenes become still pictures and the page stays complete. The same happens on devices too slow for 3D. |
| **Light first load** | The 3D scenes are fetched only when you scroll towards them. |
| **Pictures that travel** | A project's picture grows from its card into the top of its case study, in browsers that support it. |
| **Search and assistants** | Sitemap, `robots.txt`, structured data, share images, and an [`llms.txt`](https://portfolio.prashantsinha.dev/llms.txt) built from the same text as the pages. |
| **Your choice on cookies** | A banner asks before Google Analytics is used. The details are in the [privacy page](https://prashantsinha.dev/privacy). |

<img src="docs/images/phones.webp" width="900" alt="Four pages on a phone: the home page, ScoreDeck in German, the projects console, and work experience in the dark theme.">

## Built with

Version **1.0.0** of the site uses:

| What | Version | What it does here |
| --- | --- | --- |
| [Next.js](https://nextjs.org) | 16.3.4 | Pages, routing and image sizes |
| [React](https://react.dev) | 19.2.8 | Everything you see |
| [TypeScript](https://www.typescriptlang.org) | 5.9 | The language, in strict mode |
| [Tailwind CSS](https://tailwindcss.com) | 4.3 | Styling, together with the site's own colour and spacing variables |
| [three.js](https://threejs.org) | 0.186 | The 3D scenes |
| [React Three Fiber](https://r3f.docs.pmnd.rs) | 9.8 | The moving background |
| [cannon-es](https://pmndrs.github.io/cannon-es/) | 0.20 | Falling and bumping, in the 3D scenes that need it |
| [GSAP](https://gsap.com) | 3.15 | Ties the scenes to the scroll position |
| [Framer Motion](https://motion.dev) | 13.4 | Smaller entrances and transitions |
| [Lucide](https://lucide.dev) | 1.42 | Icons |

The type is Jersey 25, Space Grotesk, IBM Plex Sans, IBM Plex Mono and VT323.

## Run it yourself

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/prashantsinha3698/portfolio.git
cd portfolio/portfolio
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work on it |
| `npm run build` | Checks the types and builds the site for publishing |
| `npm start` | Serves the built site |
| `npm run lint` | Looks for likely mistakes in the code |
| `node tools/share.mjs` | Draws missing share images (needs Google Chrome). Add `--all` to redraw them |

The first build needs an internet connection, because it downloads the fonts.

There is one setting, and it is optional on your own machine. Copy `.env.example` to `.env.local` to change it:

| Setting | What it is for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The site's address in canonical links, the sitemap and link previews |

## Change the content

Almost all of the text sits apart from the layout, so you can change it without touching a component. All paths are inside `portfolio/`.

| To change | Edit |
| --- | --- |
| Text on the pages | `src/locales/en.ts` and `src/locales/de.ts` |
| Name, links and location | `src/data/profile.ts` |
| Page titles, descriptions and dates for search engines | `src/data/pages.ts` |
| The words in the scroll tours | `src/components/showcase/shows/` |
| What the terminal answers | `src/components/terminal/commands.ts` |
| Colours, spacing and shadows | `src/app/globals.css` |
| The résumé | `public/resume.pdf` |
| Project pictures | `public/projects/` |

## How the code is organised

```
.
├── docs/images/            Pictures in this README
├── LICENSE
└── portfolio/              The Next.js app
    ├── public/             Résumé, project pictures, share images
    ├── tools/              Draws the share images
    └── src/
        ├── app/            One folder per page, with the German ones under de/
        ├── components/
        │   ├── layout/     Header, footer and the case study layout
        │   ├── sections/   The parts of the home page
        │   ├── views/      The content of each page, shared by both languages
        │   ├── home/       The moving parts of the home page
        │   ├── play/       The scenes on the other pages
        │   ├── letter/     The contact letter
        │   ├── showcase/   Scroll tours, 3D scenes and the OnyxFlow demo
        │   ├── terminal/   The terminal
        │   └── ui/         Small shared pieces
        ├── data/           Profile, and the numbers behind the Quantfolio scene
        ├── lib/            Helpers, such as how fast the visitor's device is
        └── locales/        All text in English and German
```

## Publish it

The site runs on [Vercel](https://vercel.com), which publishes every push to `main`. To set up your own copy:

1. Import the repository in Vercel.
2. Set **Root Directory** to `portfolio`. Vercel recognises the rest.
3. Add `NEXT_PUBLIC_SITE_URL` with your own address.
4. Replace my name, text, résumé and pictures with yours. See [License](#license).
5. Remove the `analytics.js` line from `src/app/layout.tsx`. It loads my Google Analytics.

## The other sites

This portfolio belongs to a small family of sites that share their colours and fonts. Each has its own repository.

| Site | Address | Code |
| --- | --- | --- |
| Main site: writing, roadmaps and apps | [prashantsinha.dev](https://prashantsinha.dev) | Private |
| **This portfolio** | [portfolio.prashantsinha.dev](https://portfolio.prashantsinha.dev) | You are here |
| Salesforce roadmap | [prashantsinha.dev/roadmaps/salesforce](https://prashantsinha.dev/roadmaps/salesforce) | [salesforce-roadmap](https://github.com/prashantsinha3698/salesforce-roadmap) |
| Other learning roadmaps | [prashantsinha.dev/roadmaps](https://prashantsinha.dev/roadmaps) | [other-roadmaps](https://github.com/prashantsinha3698/other-roadmaps) |

## License

**The code** is under the [MIT License](LICENSE). You may use, change and share it, also commercially, as long as you keep the copyright notice.

**The personal content** is not for reuse: my name, résumé, portrait, the text about me and my work, and the pictures of my projects. Please replace them with your own.

Some parts belong to others and keep their own terms:

- The fonts are under the [SIL Open Font License](https://openfontlicense.org).
- GSAP is free to use under its [standard license](https://gsap.com/standard-license), which is not MIT.
- The other libraries named above are under MIT, ISC (Lucide) or Apache 2.0 (TypeScript).
- Club, league and competition names and logos in the ScoreDeck pictures belong to their owners.

© 2026 Prashant Sinha
