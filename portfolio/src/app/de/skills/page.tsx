import { pageMeta } from "@/lib/meta";
import SkillsView from "@/components/views/SkillsView";

export const metadata = pageMeta("skills", "de");

export default function GermanSkillsPage() {
  return <SkillsView locale="de" />;
}
