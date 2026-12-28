import { pageMeta } from "@/lib/meta";
import ContactView from "@/components/views/ContactView";

export const metadata = pageMeta("contact", "en");

export default function ContactPage() {
  return <ContactView locale="en" />;
}
