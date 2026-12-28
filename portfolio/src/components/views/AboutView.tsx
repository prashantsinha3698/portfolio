import Link from "next/link";
import Footer from "@/components/layout/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Clocks from "@/components/play/Clocks";
import IdBadge from "@/components/play/IdBadge";
import Portrait from "@/components/play/Portrait";
import Principles from "@/components/play/Principles";
import StoryDesk from "@/components/play/StoryDesk";
import { getTranslation, Locale } from "@/locales";

const next = {
  en: {
    title: "What I want to explore next",
    paragraphs: [
      "Looking ahead, I want to take on roles where I can combine my enterprise Salesforce development foundation with broader backend engineering. I am interested in building robust API integrations, containerized microservices, and reliable event driven pipelines.",
      "I also plan to complete my Salesforce Platform Developer I certification and continue refining my hands on knowledge of Docker, Linux tooling, and distributed data systems.",
    ],
  },
  de: {
    title: "Zukünftige Schwerpunkte",
    paragraphs: [
      "Für meine nächste berufliche Station möchte ich mein solides Fundament in der Enterprise-Salesforce-Entwicklung mit vertieftem Backend-Engineering verbinden. Besonders interessieren mich der Entwurf robuster API-Schnittstellen, containerisierter Microservices und ausfallsicherer ereignisgesteuerter Datenpipelines.",
      "Zudem plane ich den Abschluss meiner Salesforce Platform Developer I-Zertifizierung und vertiefe kontinuierlich meine praktischen Kenntnisse in Docker, Linux-Systemwerkzeugen und verteilten Datensystemen.",
    ],
  },
};

export default function AboutView({ locale }: { locale: Locale }) {
  const a = getTranslation(locale).aboutPage;
  const isDe = locale === "de";
  const base = isDe ? "/de" : "";
  const after = next[isDe ? "de" : "en"];
  // The first paragraph is two pictures: who, and where the work was.
  const [, first, rest] = /^(.+?\.) (.+)$/.exec(a.introSection.paragraphs[0])!;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <main id="main-content" style={{ flex: 1, width: "100%", paddingBottom: "6rem" }}>
        <PageHeader sectionNumber={a.headerNumber} category={a.headerCategory} title={a.headerTitle} description={a.headerDescription} />

        <Portrait title={a.introSection.title} steps={[first, rest, ...a.introSection.paragraphs.slice(1)]} isDe={isDe} />

        <section className="container ab-who">
          <div>
            <h2 className="font-display">{a.learningSection.title}</h2>
            {a.learningSection.paragraphs.map((p) => <p key={p}>{p}</p>)}
            <Clocks isDe={isDe} />
          </div>
          <IdBadge isDe={isDe} />
        </section>

        <StoryDesk chapters={a.timelineChapters} isDe={isDe} />
        <Principles isDe={isDe} />

        <section className="container ab-two">
          <h2 className="font-display">{after.title}</h2>
          <div>{after.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <nav className="container ab-next" aria-label={isDe ? "Weiterlesen" : "Read on"}>
          <Link href={`${base}/experience`} className="btn-tactile-primary">{isDe ? "Meinen Werdegang ansehen" : "See my work experience"}</Link>
          <Link href={`${base}/projects`} className="btn-tactile-secondary">{isDe ? "Projekte ansehen" : "See my projects"}</Link>
          <Link href={`${base}/contact`} className="btn-tactile-secondary">{isDe ? "Schreiben Sie mir" : "Write to me"}</Link>
        </nav>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
