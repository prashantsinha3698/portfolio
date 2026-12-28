import { pageMeta } from "@/lib/meta";
import ExperienceView from "@/components/views/ExperienceView";

export const metadata = pageMeta("experience", "en");

export default function ExperiencePage() {
  return <ExperienceView locale="en" />;
}
