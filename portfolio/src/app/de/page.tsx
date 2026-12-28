import { pageMeta } from "@/lib/meta";
import HomeView from "@/components/views/HomeView";

export const metadata = pageMeta("home", "de");

export default function GermanHomePage() {
  return <HomeView locale="de" />;
}
