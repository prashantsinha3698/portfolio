import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ContactView from "@/components/views/ContactView";

export const metadata = pageMeta("contact", "de");

export default function GermanContactPage() {
  return (
    <>
      <JsonLd data={pageLd("contact", "de")} />
      <ContactView locale="de" />
    </>
  );
}
