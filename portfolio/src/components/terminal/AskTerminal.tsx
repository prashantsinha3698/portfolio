"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { getLocaleFromPathname } from "@/locales";
import BlockCaretInput from "./BlockCaretInput";
import { QUICK_CHIPS, brewLines, complete, run, welcome, type Line, type Seg } from "./commands";

interface Entry {
  id: number;
  line: Line;
}

const MAX_ENTRIES = 600;
const PROMPT_USER = "visitor";
const PROMPT_HOST = "prashant";

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function isPhone() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches;
}

/**
 * A pretend zsh that answers questions about Prashant from the portfolio's own data.
 * Stays mounted once opened, so the scrollback survives closing and page changes.
 */
export default function AskTerminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname() || "/";
  const locale = getLocaleFromPathname(pathname);
  const router = useRouter();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const histIdx = useRef<number | null>(null);
  const nextId = useRef(0);
  const booted = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const brewTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const push = useCallback((lines: Line[]) => {
    setEntries((prev) => {
      const next = [...prev, ...lines.map((line) => ({ id: nextId.current++, line }))];
      return next.length > MAX_ENTRIES ? next.slice(next.length - MAX_ENTRIES) : next;
    });
  }, []);

  const execute = useCallback(
    (raw: string, { record = true }: { record?: boolean } = {}) => {
      const input = raw.trim();
      const echo: Line = { kind: "echo", segs: [input] };
      if (!input) {
        push([echo]);
        return;
      }
      const res = run(input, locale, history);
      if (record) setHistory((h) => (h[h.length - 1] === input ? h : [...h, input].slice(-50)));
      histIdx.current = null;

      if (res.action?.type === "clear") {
        setEntries([]);
        return;
      }
      if (res.action?.type === "close") {
        onClose();
        return;
      }
      push([echo, ...res.lines]);

      if (res.action?.type === "navigate") {
        const href = res.action.href;
        setTimeout(() => {
          router.push(href);
          if (isPhone()) onClose();
        }, 250);
      }
      if (res.action?.type === "brew") {
        if (brewTimer.current) clearInterval(brewTimer.current);
        const id = nextId.current++;
        let pct = reducedMotion() ? 100 : 0;
        setEntries((prev) => [...prev, { id, line: brewLines(locale, pct) }]);
        if (pct < 100) {
          brewTimer.current = setInterval(() => {
            pct = Math.min(100, pct + 5);
            setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, line: brewLines(locale, pct) } : e)));
            if (pct >= 100 && brewTimer.current) clearInterval(brewTimer.current);
          }, 110);
        }
      }
    },
    [history, locale, onClose, push, router],
  );

  // First open: greet and show the menu straight away.
  useEffect(() => {
    if (!open || booted.current) return;
    booted.current = true;
    push(welcome(locale));
    execute("help", { record: false });
  }, [open, locale, push, execute]);

  useEffect(() => () => { if (brewTimer.current) clearInterval(brewTimer.current); }, []);

  // Keep the newest output in view.
  useLayoutEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, open]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [open]);

  // Phones get a full sheet, so stop the page scrolling behind it.
  useEffect(() => {
    if (!open || !isPhone()) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!history.length) return;
      e.preventDefault();
      const cur = histIdx.current ?? history.length;
      const nextIdx = e.key === "ArrowUp" ? Math.max(0, cur - 1) : cur + 1;
      if (nextIdx >= history.length) {
        histIdx.current = null;
        setValue("");
      } else {
        histIdx.current = nextIdx;
        setValue(history[nextIdx]);
      }
    } else if (e.key === "Tab") {
      const matches = complete(value);
      if (!value.trim() || !matches.length) return; // let Tab move focus normally
      e.preventDefault();
      if (matches.length === 1) {
        setValue(matches[0] + " ");
      } else {
        let prefix = matches[0];
        for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
        if (prefix.length > value.trim().length) setValue(prefix);
        push([{ kind: "echo", segs: [value] }, { kind: "muted", segs: matches.flatMap((m) => [{ text: m, cmd: m }, "  "]) }]);
      }
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  const runChip = (c: string) => {
    execute(c);
    inputRef.current?.focus({ preventScroll: true });
  };

  const renderSeg = (s: Seg, i: number) => {
    if (typeof s === "string") return <span key={i}>{s}</span>;
    const cls = s.tone ? `askt-${s.tone}` : undefined;
    if (s.cmd) {
      return (
        <button key={i} type="button" className="askt-cmd" onClick={() => runChip(s.cmd!)}>
          {s.text}
        </button>
      );
    }
    if (s.href) {
      if (s.external) {
        const mail = s.href.startsWith("mailto:");
        return (
          <a key={i} className="askt-link" href={s.href} {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
            {s.text}
          </a>
        );
      }
      return (
        <Link key={i} className="askt-link" href={s.href} onClick={() => isPhone() && onClose()}>
          {s.text}
        </Link>
      );
    }
    return <span key={i} className={cls}>{s.text}</span>;
  };

  const prompt = (
    <span className="askt-prompt" aria-hidden="true">
      <span className="askt-green">{PROMPT_USER}@{PROMPT_HOST}</span> <span className="askt-accent">~</span> %
    </span>
  );

  return (
    <section
      className="askt"
      role="dialog"
      aria-modal="false"
      aria-label={locale === "de" ? "Terminal: Fragen zu Prashant" : "Terminal: ask about Prashant"}
      hidden={!open}
      translate="no"
    >
      <header className="askt-bar">
        <span className="askt-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="askt-title">{PROMPT_USER}@{PROMPT_HOST}: ~ — zsh</span>
        <button type="button" className="askt-close" onClick={onClose} aria-label={locale === "de" ? "Terminal schließen" : "Close terminal"}>
          <X size={16} aria-hidden="true" />
        </button>
      </header>

      <div
        className="askt-log"
        ref={logRef}
        role="log"
        aria-live="polite"
        onMouseUp={() => {
          // Click in the scrollback to type, unless the visitor is selecting text.
          if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
        }}
      >
        {entries.map(({ id, line }) => (
          <div key={id} className={`askt-line${line.kind ? ` askt-${line.kind}` : ""}`}>
            {line.kind === "echo" && prompt}
            {line.kind === "echo" && " "}
            {line.segs.map(renderSeg)}
          </div>
        ))}
        <form
          className="askt-input"
          onSubmit={(e) => {
            e.preventDefault();
            execute(value);
            setValue("");
          }}
        >
          <label htmlFor="askt-field">{prompt}</label>
          <BlockCaretInput
            id="askt-field"
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-label={locale === "de" ? "Befehl oder Frage eingeben" : "Type a command or a question"}
            placeholder={entries.length < 30 ? (locale === "de" ? "help, skills python, oder eine Frage …" : "help, skills python, or a question …") : ""}
          />
        </form>
      </div>

      <nav className="askt-chips" aria-label={locale === "de" ? "Schnellbefehle" : "Quick commands"}>
        {QUICK_CHIPS.map((c) => (
          <button key={c} type="button" onClick={() => runChip(c)}>
            {c}
          </button>
        ))}
      </nav>
    </section>
  );
}
