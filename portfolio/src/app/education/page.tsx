import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import EducationView from "@/components/views/EducationView";

export const metadata = pageMeta("education", "en");

export default function EducationPage() {
  return (
    <>
      <JsonLd data={pageLd("education", "en")} />
      <EducationView locale="en" />
    </>
  );
}
