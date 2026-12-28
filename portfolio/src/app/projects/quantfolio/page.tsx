import { pageMeta } from "@/lib/meta";
import QuantfolioView from "@/components/views/QuantfolioView";

export const metadata = pageMeta("quantfolio", "en");

export default function QuantfolioCaseStudyPage() {
  return <QuantfolioView locale="en" />;
}
