import JsonLd from "@/components/JsonLd";
import { pageMeta } from "@/lib/meta";
import { pageLd } from "@/lib/schema";
import HomeView from "@/components/views/HomeView";

export const metadata = pageMeta("home", "de");

export default function GermanHomePage() {
  return (
    <>
      <JsonLd data={pageLd("home", "de")} />
      <HomeView locale="de" />
    </>
  );
}
