import { pageMeta } from "@/lib/meta";
import OnyxflowView from "@/components/views/OnyxflowView";

export const metadata = pageMeta("onyxflow", "de");

export default function GermanOnyxFlowDocPage() {
  return <OnyxflowView locale="de" />;
}
