import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import HomeView from "@/components/views/HomeView";

export const metadata = pageMeta("home", "en");

export default function Home() {
  return (
    <>
      <JsonLd data={pageLd("home", "en")} />
      <HomeView locale="en" />
    </>
  );
}
