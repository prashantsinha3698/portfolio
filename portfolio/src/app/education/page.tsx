import { pageMeta } from "@/lib/meta";
import EducationView from "@/components/views/EducationView";

export const metadata = pageMeta("education", "en");

export default function EducationPage() {
  return <EducationView locale="en" />;
}
