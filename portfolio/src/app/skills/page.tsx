import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import SkillsView from "@/components/views/SkillsView";

export const metadata = pageMeta("skills", "en");

export default function SkillsPage() {
  return (
    <>
      <JsonLd data={pageLd("skills", "en")} />
      <SkillsView locale="en" />
    </>
  );
}
