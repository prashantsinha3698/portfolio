import type { Metadata } from "next";
import OnyxflowView from "@/components/views/OnyxflowView";

export const metadata: Metadata = {
  title: "OnyxFlow Project Case Study | Prashant Sinha",
  description: "OnyxFlow is a crypto futures trading engine in development. See how it is built, pull the plug on a simulation, and read what is being tested.",
  alternates: {
    canonical: "/projects/onyxflow",
    languages: {
      en: "/projects/onyxflow",
      de: "/de/projects/onyxflow",
    },
  },
};

export default function OnyxFlowDocPage() {
  return <OnyxflowView locale="en" />;
}
