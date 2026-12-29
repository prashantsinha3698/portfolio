import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ScoreDeckView from "@/components/views/ScoreDeckView";

export const metadata = pageMeta("scoredeck", "en");

export default function ScoreDeckCaseStudyPage() {
  return (
    <>
      <JsonLd data={pageLd("scoredeck", "en")} />
      <ScoreDeckView locale="en" />
    </>
  );
}
