import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ProjectsView from "@/components/views/ProjectsView";

export const metadata = pageMeta("projects", "de");

export default function GermanProjectsPage() {
  return (
    <>
      <JsonLd data={pageLd("projects", "de")} />
      <ProjectsView locale="de" />
    </>
  );
}
