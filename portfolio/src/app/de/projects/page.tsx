import { pageMeta } from "@/lib/meta";
import ProjectsView from "@/components/views/ProjectsView";

export const metadata = pageMeta("projects", "de");

export default function GermanProjectsPage() {
  return <ProjectsView locale="de" />;
}
