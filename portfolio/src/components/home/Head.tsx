import SectionLabel from "@/components/ui/SectionLabel";

/** The heading every section of the home page starts with. */
export default function Head({ number, label, title, text }: { number: string; label: string; title: string; text: string }) {
  return (
    <header className="hm-head">
      <div>
        <SectionLabel number={number} label={label} />
        <h2 className="font-display">{title}</h2>
      </div>
      <p>{text}</p>
    </header>
  );
}
