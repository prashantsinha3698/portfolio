"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { getLocaleFromPathname } from "@/locales";

// The terminal and its answers load only when someone first opens it.
const loadTerminal = () => import("./AskTerminal");
const AskTerminal = dynamic(loadTerminal, { ssr: false });

/** Floating ">_ ask me" button, plus the ` key, that opens the portfolio terminal. */
export default function AskLauncher() {
  const locale = getLocaleFromPathname(usePathname() || "/");
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const show = useCallback(() => {
    setMounted(true);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  // Hand focus back to the button once it is visible again.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) buttonRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "`" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if (typing && el?.id !== "askt-field") return;
      e.preventDefault();
      if (open) close();
      else show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, show, close]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="askt-launch"
        hidden={open}
        onClick={show}
        onPointerEnter={() => void loadTerminal()}
        onFocus={() => void loadTerminal()}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={locale === "de" ? "Frag mich etwas (Taste `)" : "Ask me anything (press `)"}
        translate="no"
      >
        <span className="askt-launch-glyph" aria-hidden="true">&gt;_</span>
        <span className="askt-launch-label">{locale === "de" ? "frag mich" : "ask me"}</span>
        <span className="askt-launch-cursor" aria-hidden="true" />
      </button>
      {mounted && <AskTerminal open={open} onClose={close} />}
    </>
  );
}
