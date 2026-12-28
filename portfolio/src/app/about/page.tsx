import { pageMeta } from "@/lib/meta";
import AboutView from "@/components/views/AboutView";

export const metadata = pageMeta("about", "en");

export default function AboutPage() {
  return <AboutView locale="en" />;
}
