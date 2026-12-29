import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import AboutView from "@/components/views/AboutView";

export const metadata = pageMeta("about", "en");

export default function AboutPage() {
  return (
    <>
      <JsonLd data={pageLd("about", "en")} />
      <AboutView locale="en" />
    </>
  );
}
