import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ExperienceView from "@/components/views/ExperienceView";

export const metadata = pageMeta("experience", "de");

export default function GermanExperiencePage() {
  return (
    <>
      <JsonLd data={pageLd("experience", "de")} />
      <ExperienceView locale="de" />
    </>
  );
}
