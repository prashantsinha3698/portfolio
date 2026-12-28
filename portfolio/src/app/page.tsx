import { pageMeta } from "@/lib/meta";
import HomeView from "@/components/views/HomeView";

export const metadata = pageMeta("home", "en");

export default function Home() {
  return <HomeView locale="en" />;
}
