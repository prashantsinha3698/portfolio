import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono, VT323, Jersey_25 } from "next/font/google";
import ScrollObserver from "@/components/ui/ScrollObserver";
import LocaleHtmlLangSync from "@/components/ui/LocaleHtmlLangSync";
import ClientOverlayMount from "@/components/ui/ClientOverlayMount";
import IntroLoader from "@/components/ui/IntroLoader";
import ScrollProgressBar from "@/components/ui/ScrollProgressBar";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-vt323",
  display: "swap",
  preload: false,
});

const jersey25 = Jersey_25({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jersey-25",
  display: "swap",
  preload: false,
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://iam-prashant-sinha-portfolio.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Prashant Sinha | Salesforce Developer",
    template: "%s | Prashant Sinha",
  },
  description:
    "Prashant Sinha is a Salesforce Developer based in Raipur, India. Experience with Salesforce development, automation, integrations and software projects.",
  keywords: [
    "Prashant Sinha",
    "Salesforce Developer",
    "Systems Engineer",
    "Apex",
    "LWC",
    "SOQL",
    "REST APIs",
    "Python",
    "OnyxFlow",
    "Quantfolio",
    "Tata Consultancy Services",
    "Enterprise Integration",
  ],
  authors: [{ name: "Prashant Sinha", url: siteUrl }],
  creator: "Prashant Sinha",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    title: "Prashant Sinha | Salesforce Developer & Systems Engineer",
    description:
      "Enterprise Salesforce integrations at scale + independent quantitative and algorithmic systems.",
    siteName: "Prashant Sinha",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prashant Sinha | Salesforce Developer & Systems Engineer",
    description:
      "Enterprise Salesforce integrations at scale + independent quantitative and algorithmic systems.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/avatar.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F7F4" },
    { media: "(prefers-color-scheme: dark)", color: "#0C0D0E" },
  ],
};

// Before paint: show the intro loader only on the first visit in a browser session, and
// never to visitors who prefer reduced motion (IntroLoader.tsx reads html.psl-on).
const introScript = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('ps_intro_seen')==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('psl-on');}catch(e){}})();`;

const localeScript = `
  (function() {
    try {
      var p = window.location.pathname || '';
      if (p === '/de' || p.indexOf('/de/') === 0) {
        document.documentElement.lang = 'de';
      } else {
        document.documentElement.lang = 'en';
      }
    } catch(e) {}
  })();
`;

const themeScript = `
  (function() {
    try {
      var stored = localStorage.getItem('theme');
      // Default to dark on first visit (no stored preference)
      var theme = stored || 'dark';
      document.documentElement.setAttribute('data-theme', theme);
    } catch(e) {}
  })();
`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Prashant Sinha",
  jobTitle: "Salesforce Developer & Systems Engineer",
  description:
    "Salesforce Developer and Systems Engineer. 3+ years enterprise Salesforce integrations at Tata Consultancy Services.",
  url: siteUrl,
  email: "iam.prashantsinha@yahoo.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Raipur",
    addressCountry: "IN",
  },
  sameAs: [
    "https://www.linkedin.com/in/prashant-sinha3",
    "https://github.com/prashantsinha3698",
    "https://www.codewars.com/users/prashant.sinha",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/svg+xml" href="/avatar.svg" />
        <link rel="icon" type="image/png" href="/icon.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <Script
          id="locale-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: localeScript }}
        />
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        {/* Google Analytics and the cookie choice. One file for all the sites, kept in prashantsinha-dev/public. */}
        <script async src="https://www.prashantsinha.dev/analytics.js" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} ${vt323.variable} ${jersey25.variable}`}
        suppressHydrationWarning
        data-grammarly="false"
        data-enable-grammarly="false"
        spellCheck={false}
      >
        <IntroLoader eyebrow="Portfolio" role="Salesforce Developer" host="portfolio.prashantsinha.dev" />
        <LocaleHtmlLangSync />
        <ScrollObserver />
        <ScrollProgressBar />
        <ClientOverlayMount />
        {children}
      </body>
    </html>
  );
}
