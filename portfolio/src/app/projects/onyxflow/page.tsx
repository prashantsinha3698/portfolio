import { pageMeta } from "@/lib/meta";
import OnyxflowView from "@/components/views/OnyxflowView";

export const metadata = pageMeta("onyxflow", "en");

export default function OnyxFlowDocPage() {
  return <OnyxflowView locale="en" />;
}
