import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import QuantfolioView from "@/components/views/QuantfolioView";

export const metadata = pageMeta("quantfolio", "de");

export default function GermanQuantfolioCaseStudyPage() {
  return (
    <>
      <JsonLd data={pageLd("quantfolio", "de")} />
      <QuantfolioView locale="de" />
    </>
  );
}
