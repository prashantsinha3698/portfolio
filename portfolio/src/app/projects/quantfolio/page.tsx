import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import QuantfolioView from "@/components/views/QuantfolioView";

export const metadata = pageMeta("quantfolio", "en");

export default function QuantfolioCaseStudyPage() {
  return (
    <>
      <JsonLd data={pageLd("quantfolio", "en")} />
      <QuantfolioView locale="en" />
    </>
  );
}
