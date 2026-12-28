import { pageMeta } from "@/lib/meta";
import EducationView from "@/components/views/EducationView";

export const metadata = pageMeta("education", "de");

export default function GermanEducationPage() {
  return <EducationView locale="de" />;
}
