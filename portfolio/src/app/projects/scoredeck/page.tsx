import { pageMeta } from "@/lib/meta";
import ScoreDeckView from "@/components/views/ScoreDeckView";

export const metadata = pageMeta("scoredeck", "en");

export default function ScoreDeckCaseStudyPage() {
  return <ScoreDeckView locale="en" />;
}
