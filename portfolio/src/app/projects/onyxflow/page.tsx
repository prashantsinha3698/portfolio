import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import OnyxflowView from "@/components/views/OnyxflowView";

export const metadata = pageMeta("onyxflow", "en");

export default function OnyxFlowDocPage() {
  return (
    <>
      <JsonLd data={pageLd("onyxflow", "en")} />
      <OnyxflowView locale="en" />
    </>
  );
}
