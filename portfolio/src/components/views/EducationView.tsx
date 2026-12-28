import Link from "next/link";
import Footer from "@/components/layout/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Certificates from "@/components/play/Certificates";
import { LabTable, Letters, Training } from "@/components/play/EducationExtras";
import LabBoard from "@/components/play/LabBoard";
import { getTranslation, Locale } from "@/locales";

export default function EducationView({ locale }: { locale: Locale }) {
  const e = getTranslation(locale).educationPage;
  const isDe = locale === "de";
  const labs = e.labsSection.labs;
  const meter = isDe
    ? [["Abschluss-CPI", "7,62", "First Division"], ["Gesamtpunkte", "4641", "von 6800, das sind 68,25 %"], ["CSVTU-Credits", "247", "8 Semester abgeschlossen"], ["ECTS-Äquivalent", "240", "europäischer Standard"]]
    : [["Final CPI", "7.62", "First division"], ["Total marks", "4641", "of 6800, which is 68.25%"], ["CSVTU credits", "247", "8 semesters completed"], ["ECTS equivalent", "240", "European standard"]];

  return (
    <div style={{ minHeight: "100vh", width: "100%", display: "flex", flexDirection: "column", background: "var(--bg-canvas)", color: "var(--ink-primary)" }}>
      <main id="main-content" style={{ flex: 1, width: "100%", paddingBottom: "6rem" }}>
        <PageHeader sectionNumber={e.headerNumber} category={e.headerCategory} title={e.headerTitle} description={e.headerDescription} />

        <section className="container ed-degree">
          <div>
            <h2 className="font-display">{isDe ? "Bachelor of Engineering (B.E.) in Elektronik & Telekommunikation" : "Bachelor of Engineering in Electronics & Telecommunication"}</h2>
            <strong>New Government Engineering College, Raipur (C.G.), 2015{isDe ? " bis " : " to "}2019</strong>
            <p className="ed-uni">
              {isDe ? "Zugehörige Universität" : "Affiliating university"}: Chhattisgarh Swami Vivekananda Technical University (CSVTU), Bhilai
            </p>
            <p>
              {isDe
                ? "Vierjähriges technisches Hochschulstudium mit den Schwerpunkten Signaltheorie, digitale Schaltungssynthese, Mikroprozessoren, Regelungstechnik und Kommunikationsprotokolle. Die fundierte Ausbildung in physikalischen Hardwaregrenzen, Speicherarchitekturen und hardwarenaher Kommunikation schuf eine solide Basis für meinen späteren Schwerpunkt auf Enterprise-Softwareentwicklung, Datenpipelines und verteilte Systemarchitekturen."
                : "Four-year formal engineering degree covering signals, digital circuit synthesis, microprocessors, control systems, and communication protocols. The program provided a solid foundation in how physical hardware constraints, memory architecture, and low-level communication function before shifting focus toward enterprise software development, data pipelines, and systems architecture."}
            </p>
          </div>
          <dl className="ed-meter">
            {meter.map(([label, value, note]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd><b>{value}</b><span>{note}</span></dd>
              </div>
            ))}
          </dl>
        </section>

        <LabBoard labs={labs} isDe={isDe} />
        <Training isDe={isDe} />
        <Certificates isDe={isDe} />
        <Letters isDe={isDe} />
        <LabTable labs={labs} isDe={isDe} />

        <nav className="container ed-next" aria-label={isDe ? "Weiterlesen" : "Read on"}>
          <Link href={isDe ? "/de/skills" : "/skills"} className="btn-tactile-primary">{isDe ? "Meine Kenntnisse ansehen" : "See my skills"}</Link>
          <Link href={isDe ? "/de/experience" : "/experience"} className="btn-tactile-secondary">{isDe ? "Meinen Werdegang ansehen" : "See my work experience"}</Link>
        </nav>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
