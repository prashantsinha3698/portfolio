import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import EducationView from "@/components/views/EducationView";

export const metadata = pageMeta("education", "de");

export default function GermanEducationPage() {
  return (
    <>
      <JsonLd data={pageLd("education", "de")} />
      <EducationView locale="de" />
    </>
  );
}
