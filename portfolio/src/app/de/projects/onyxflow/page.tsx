import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import OnyxflowView from "@/components/views/OnyxflowView";

export const metadata = pageMeta("onyxflow", "de");

export default function GermanOnyxFlowDocPage() {
  return (
    <>
      <JsonLd data={pageLd("onyxflow", "de")} />
      <OnyxflowView locale="de" />
    </>
  );
}
