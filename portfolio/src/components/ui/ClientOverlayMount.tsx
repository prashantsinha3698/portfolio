"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import HomeBackdrop from "@/components/ui/HomeBackdrop";

const AskLauncher = dynamic(() => import("@/components/terminal/AskLauncher"), {
  ssr: false,
});

export default function ClientOverlayMount() {
  const pathname = usePathname();
  const isHomePage = pathname === "/" || pathname === "/de" || pathname === "";

  return (
    <>
      {isHomePage && <HomeBackdrop />}
      <AskLauncher />
    </>
  );
}
