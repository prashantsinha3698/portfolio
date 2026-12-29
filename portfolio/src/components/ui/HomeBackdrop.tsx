"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { hasGpu } from "@/lib/perfTier";
import StillGlobe from "./StillGlobe";

// The three.js particle globe behind the home page. Client-only, and only downloaded where a graphics card can draw it.
const SubtleScrollCanvas = dynamic(() => import("./SubtleScrollCanvas"), { ssr: false });

export default function HomeBackdrop() {
  const [moving, setMoving] = useState<boolean | null>(null);
  useEffect(() => { setMoving(hasGpu()); }, []);
  if (moving === null) return null;
  return moving ? <SubtleScrollCanvas /> : <StillGlobe />;
}
