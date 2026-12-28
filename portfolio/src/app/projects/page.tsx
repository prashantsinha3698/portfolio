import { pageMeta } from "@/lib/meta";
import ProjectsView from "@/components/views/ProjectsView";

export const metadata = pageMeta("projects", "en");

export default function ProjectsPage() {
  return <ProjectsView locale="en" />;
}
