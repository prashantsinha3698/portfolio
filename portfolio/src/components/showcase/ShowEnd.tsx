import type { ReactNode } from "react";

/** The end of the tour: what to do next, before the written case study. */
export default function ShowEnd({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="show-end">
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="project-doc-actions show-end-actions">{children}</div>
    </section>
  );
}
