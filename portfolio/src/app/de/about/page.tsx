import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import AboutView from "@/components/views/AboutView";

export const metadata = pageMeta("about", "de");

export default function GermanAboutPage() {
  return (
    <>
      <JsonLd data={pageLd("about", "de")} />
      <AboutView locale="de" />
    </>
  );
}
