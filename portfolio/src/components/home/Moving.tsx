"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, type MotionStyle } from "framer-motion";

type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/**
 * A section that knows how far it has been scrolled: `--p` goes from 0 to 1 on its way through the window,
 * and the stylesheet does the rest. People who ask for less motion get the finished state (see home.css).
 */
export default function Moving({ id, label, className, offset = ["start 0.8", "end 0.8"], children }: { id: string; label: string; className: string; offset?: Offset; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const p = useSpring(scrollYProgress, { stiffness: 150, damping: 30, restDelta: 0.0005 });
  return (
    <motion.section ref={ref} id={id} aria-label={label} className={`hm ${className}`} style={{ "--p": p } as MotionStyle}>
      <div className="container">{children}</div>
    </motion.section>
  );
}
