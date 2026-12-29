import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import SkillsView from "@/components/views/SkillsView";

export const metadata = pageMeta("skills", "de");

export default function GermanSkillsPage() {
  return (
    <>
      <JsonLd data={pageLd("skills", "de")} />
      <SkillsView locale="de" />
    </>
  );
}
