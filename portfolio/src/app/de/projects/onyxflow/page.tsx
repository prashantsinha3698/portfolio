import type { Metadata } from "next";
import OnyxflowView from "@/components/views/OnyxflowView";

export const metadata: Metadata = {
  title: "OnyxFlow Fallstudie | Prashant Sinha",
  description: "OnyxFlow ist eine Trading-Engine für Krypto-Futures in Entwicklung. So ist sie gebaut, so übersteht sie einen Stromausfall, und das wird gerade getestet.",
  alternates: {
    canonical: "/de/projects/onyxflow",
    languages: {
      en: "/projects/onyxflow",
      de: "/de/projects/onyxflow",
    },
  },
  openGraph: {
    locale: "de_DE",
    title: "OnyxFlow Fallstudie | Prashant Sinha",
    description: "OnyxFlow ist eine Trading-Engine für Krypto-Futures in Entwicklung. So ist sie gebaut, so übersteht sie einen Stromausfall, und das wird gerade getestet.",
  },
};

export default function GermanOnyxFlowDocPage() {
  return <OnyxflowView locale="de" />;
}
