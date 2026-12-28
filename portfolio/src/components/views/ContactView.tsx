import Footer from "@/components/layout/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Letter from "@/components/letter/Letter";
import CopyEmail from "@/components/letter/CopyEmail";
import { letterText } from "@/components/letter/letterText";
import { profile } from "@/data/profile";
import type { Locale } from "@/locales";

export default function ContactView({ locale }: { locale: Locale }) {
  const isDe = locale === "de";
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <main id="main-content" className="letter-page">
        <PageHeader
          sectionNumber="07"
          title={isDe ? "Kontakt" : "Contact"}
          description={
            isDe
              ? "Schreiben Sie mir einen Brief: ausfüllen und verschließen. Diese Seite verschickt und speichert nichts: Der Brief öffnet sich in Ihrem eigenen E-Mail-Programm."
              : "Write me a letter: fill it in and seal it. This page sends and stores nothing: the letter opens in your own email app."
          }
        />
        <div className="container">
          <CopyEmail isDe={isDe} />
          <Letter email={profile.email} text={letterText[isDe ? "de" : "en"]} />
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
