import { pageMeta } from "@/lib/meta";
import ExperienceView from "@/components/views/ExperienceView";

export const metadata = pageMeta("experience", "de");

export default function GermanExperiencePage() {
  return <ExperienceView locale="de" />;
}
