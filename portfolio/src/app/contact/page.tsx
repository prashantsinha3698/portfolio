import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ContactView from "@/components/views/ContactView";

export const metadata = pageMeta("contact", "en");

export default function ContactPage() {
  return (
    <>
      <JsonLd data={pageLd("contact", "en")} />
      <ContactView locale="en" />
    </>
  );
}
