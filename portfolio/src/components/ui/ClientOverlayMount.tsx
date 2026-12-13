"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const AskLauncher = dynamic(() => import("@/components/terminal/AskLauncher"), {
  ssr: false,
});

const SubtleScrollCanvas = dynamic(
  () => import("@/components/ui/SubtleScrollCanvas"),
  { ssr: false }
);

export default function ClientOverlayMount() {
  const pathname = usePathname();
  const isHomePage = pathname === "/" || pathname === "/de" || pathname === "";

  return (
    <>
      {isHomePage && <SubtleScrollCanvas />}
      <AskLauncher />
    </>
  );
}
