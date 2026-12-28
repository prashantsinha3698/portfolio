import { pageMeta } from "@/lib/meta";
import AboutView from "@/components/views/AboutView";

export const metadata = pageMeta("about", "de");

export default function GermanAboutPage() {
  return <AboutView locale="de" />;
}
