import { pageMeta } from "@/lib/meta";
import SkillsView from "@/components/views/SkillsView";

export const metadata = pageMeta("skills", "en");

export default function SkillsPage() {
  return <SkillsView locale="en" />;
}
