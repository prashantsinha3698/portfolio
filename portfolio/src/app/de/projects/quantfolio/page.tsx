import { pageMeta } from "@/lib/meta";
import QuantfolioView from "@/components/views/QuantfolioView";

export const metadata = pageMeta("quantfolio", "de");

export default function GermanQuantfolioCaseStudyPage() {
  return <QuantfolioView locale="de" />;
}
