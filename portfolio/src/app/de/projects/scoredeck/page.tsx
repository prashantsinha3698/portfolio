import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ScoreDeckView from "@/components/views/ScoreDeckView";

export const metadata = pageMeta("scoredeck", "de");

export default function GermanScoreDeckCaseStudyPage() {
  return (
    <>
      <JsonLd data={pageLd("scoredeck", "de")} />
      <ScoreDeckView locale="de" />
    </>
  );
}
