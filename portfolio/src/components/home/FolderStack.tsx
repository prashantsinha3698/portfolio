"use client";

import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import FolderTab from "@/components/ui/FolderTab";
import { smoothScrollTo } from "@/lib/scroll";

/** One folder: it stays where it is while the next one slides over it, and leans back a little. */
function Folder({ i, count, title, progress, onOpen, children }: { i: number; count: number; title: string; progress: MotionValue<number>; onOpen: () => void; children: ReactNode }) {
  const from = i / count, to = (i + 1) / count;
  const last = i === count - 1;
  const scale = useTransform(progress, [from, to], [1, last ? 1 : 0.965]);
  const rotate = useTransform(progress, [from, to], [0, last ? 0 : i % 2 ? 0.9 : -0.9]);
  return (
    <li className="fs-item" style={{ "--i": i } as CSSProperties} onFocusCapture={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) onOpen(); }}>
      <motion.div style={{ scale, rotate }}>
        <div className="fs-tab"><FolderTab active number={`0${i + 1}`} title={title} onClick={onOpen} /></div>
        <div className="fs-card">{children}</div>
      </motion.div>
    </li>
  );
}

/** Project folders in a drawer. A folder taller than the window is scrolled to its end before the next one covers it. */
export default function FolderStack({ titles, children }: { titles: string[]; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.1", "end end"] });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const sizes = new ResizeObserver(() => items.forEach((item) => item.style.setProperty("--h", `${item.offsetHeight}px`)));
    items.forEach((item) => sizes.observe(item));
    return () => sizes.disconnect();
  }, []);

  const open = (i: number) => {
    const el = list.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const gap = items[1] ? parseFloat(getComputedStyle(items[1]).marginTop) || 0 : 0;
    const before = items.slice(0, i).reduce((sum, item) => sum + item.offsetHeight + gap, 0);
    smoothScrollTo(el.getBoundingClientRect().top + scrollY + before - 74, { duration: 700 });
  };

  return (
    <ul className="fs" ref={list}>
      {Children.map(children, (child, i) => (
        <Folder key={titles[i]} i={i} count={titles.length} title={titles[i]} progress={scrollYProgress} onOpen={() => open(i)}>{child}</Folder>
      ))}
    </ul>
  );
}
