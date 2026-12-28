import Footer from "@/components/layout/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Certificates from "@/components/play/Certificates";
import SkillKeyboard from "@/components/play/SkillKeyboard";
import { getTranslation, Locale } from "@/locales";

export default function SkillsView({ locale }: { locale: Locale }) {
  const s = getTranslation(locale).skillsPage;
  const isDe = locale === "de";
  return (
    <div style={{ minHeight: "100vh", width: "100%", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <main id="main-content" style={{ flex: 1, width: "100%", paddingBottom: "6rem" }}>
        <PageHeader sectionNumber={s.headerNumber} category={s.headerCategory} title={s.headerTitle} description={s.headerDescription} />
        <SkillKeyboard groups={s.capabilities} summary={s.summaryParagraphs} isDe={isDe} />
        <Certificates isDe={isDe} />
      </main>
      <Footer locale={locale} />
    </div>
  );
}
