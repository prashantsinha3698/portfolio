import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ExperienceView from "@/components/views/ExperienceView";

export const metadata = pageMeta("experience", "en");

export default function ExperiencePage() {
  return (
    <>
      <JsonLd data={pageLd("experience", "en")} />
      <ExperienceView locale="en" />
    </>
  );
}
