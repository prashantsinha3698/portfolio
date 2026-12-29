import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import ProjectsView from "@/components/views/ProjectsView";

export const metadata = pageMeta("projects", "en");

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={pageLd("projects", "en")} />
      <ProjectsView locale="en" />
    </>
  );
}
