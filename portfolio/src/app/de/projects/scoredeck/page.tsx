import { pageMeta } from "@/lib/meta";
import ScoreDeckView from "@/components/views/ScoreDeckView";

export const metadata = pageMeta("scoredeck", "de");

export default function GermanScoreDeckCaseStudyPage() {
  return <ScoreDeckView locale="de" />;
}
