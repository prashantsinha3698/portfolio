import { pageMeta } from "@/lib/meta";
import ContactView from "@/components/views/ContactView";

export const metadata = pageMeta("contact", "de");

export default function GermanContactPage() {
  return <ContactView locale="de" />;
}
