"use client";

import { Fragment, useRef } from "react";
import { useScrollAnimation } from "./scroll";

/** A statement whose words light up as it passes the middle of the screen. */
export default function LitText({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useScrollAnimation(ref, ({ gsap }, root) => {
    gsap.fromTo(
      root.querySelectorAll("span"),
      { opacity: 0.16 },
      { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 48%", scrub: true } }
    );
  });

  return (
    <section className="lit">
      <p ref={ref}>
        {children.split(" ").map((word, i) => (
          <Fragment key={i}>
            <span>{word}</span>{" "}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
