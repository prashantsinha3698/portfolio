"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Mail, PenLine } from "lucide-react";
import StampArt from "./stamps";
import "./letter.css";

export interface LetterReason {
  id: string;
  /** On the stamp. */
  label: string;
  /** Ends the sentence "this is about …". */
  about: string;
  subject: string;
  /** What helps me answer, shown in the empty letter. */
  hint: string;
  art: string;
  tone: "crimson" | "forest" | "violet" | "mustard";
}

export interface LetterText {
  locale: string;
  stampLegend: string;
  greeting: string;
  nameBefore: string;
  nameLabel: string;
  companyBefore: string;
  companyLabel: string;
  aboutBefore: string;
  messageLabel: string;
  closing: string;
  signature: string;
  seal: string;
  sealNote: string;
  from: string;
  to: string;
  address: string[];
  sealedTitle: string;
  sealedText: string;
  copyLetter: string;
  copied: string;
  copyFailed: string;
  openAgain: string;
  change: string;
  reasons: LetterReason[];
}

const LIMIT = 1500; // some email apps cut off longer links

/**
 * A letter that ends up in the visitor's own email app. This page sends and stores nothing.
 * The email link is opened from a button, never from an <a href>: a link with the letter in it
 * could end up in the click statistics.
 */
export default function Letter({ email, text, onSealed }: { email: string; text: LetterText; onSealed?: () => void }) {
  const sheet = useRef<HTMLFormElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [reason, setReason] = useState(text.reasons[0]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"writing" | "folding" | "sealed">("writing");
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const [today, setToday] = useState("");

  // The visitor's date, so it is only known in the browser.
  useEffect(() => {
    setToday(new Intl.DateTimeFormat(text.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date()));
  }, [text.locale]);

  useEffect(() => {
    if (state === "sealed") done.current?.focus();
  }, [state]);

  const sender = [name.trim(), company.trim()].filter(Boolean).join(", ");
  const letter = [
    text.greeting,
    `${text.nameBefore} ${name.trim()}${company.trim() ? `, ${text.companyBefore} ${company.trim()}` : ""}. ${text.aboutBefore} ${reason.about}.`,
    message.trim(),
    `${text.closing}\n${name.trim()}`,
  ].join("\n\n");

  const openEmail = () => {
    const subject = `${reason.subject} (${sender})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter.replace(/\n/g, "\r\n"))}`;
  };

  const seal = async (event: FormEvent) => {
    event.preventDefault();
    if (state !== "writing") return;
    setCopy("idle");
    onSealed?.();
    const from = sheet.current;
    const to = envelope.current;
    if (from && to && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("folding");
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const x = b.left + b.width / 2 - (a.left + a.width / 2);
      const y = b.top + b.height / 2 - (a.top + a.height / 2);
      // Fold in thirds, then slip into the envelope.
      const flight = from.animate(
        [
          { clipPath: "inset(0 0 0 0)", transform: "none", offset: 0 },
          { clipPath: "inset(0 0 33% 0)", transform: "none", offset: 0.22 },
          { clipPath: "inset(33% 0 33% 0)", transform: "none", offset: 0.44 },
          { clipPath: "inset(33% 0 33% 0)", transform: `translate(${x}px, ${y}px) scale(${Math.min(0.9, (b.width * 0.8) / a.width)})`, opacity: 1, offset: 0.86 },
          { clipPath: "inset(33% 0 33% 0)", transform: `translate(${x}px, ${y + 30}px) scale(${Math.min(0.9, (b.width * 0.8) / a.width)})`, opacity: 0 },
        ],
        { duration: 950, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
      );
      await flight.finished.catch(() => undefined);
    }
    setState("sealed");
    openEmail();
  };

  const copyLetter = async () => {
    try {
      await navigator.clipboard.writeText(letter);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  };

  return (
    <div className="lt" data-state={state}>
      {state === "sealed" ? (
        <div className="lt-done">
          <h2 tabIndex={-1} ref={done}>{text.sealedTitle}</h2>
          <p>{text.sealedText}</p>
          <pre tabIndex={0}>{letter}</pre>
          <div className="lt-buttons">
            <button type="button" className="lt-main" onClick={copyLetter}>
              {copy === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copy === "copied" ? text.copied : text.copyLetter}
            </button>
            <button type="button" onClick={openEmail}><Mail size={16} aria-hidden="true" /> {text.openAgain}</button>
            <button type="button" onClick={() => setState("writing")}><PenLine size={16} aria-hidden="true" /> {text.change}</button>
          </div>
          <p role="status" className="lt-status">{copy === "failed" ? text.copyFailed : ""}</p>
        </div>
      ) : (
        <form className="lt-sheet" ref={sheet} onSubmit={seal} action={`mailto:${email}`} method="post" encType="text/plain">
          <fieldset className="lt-stamps">
            <legend>{text.stampLegend}</legend>
            {text.reasons.map((r) => (
              <label key={r.id}>
                <input type="radio" name="about" value={r.id} checked={r.id === reason.id} onChange={() => setReason(r)} />
                <Stamp reason={r} />
              </label>
            ))}
          </fieldset>

          <p className="lt-date">{today || "\u00a0"}</p>
          <p className="lt-hello">{text.greeting}</p>
          <p className="lt-line">
            {text.nameBefore}{" "}
            <label className="lt-blank">
              <input name="name" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <small>{text.nameLabel}</small>
            </label>
            , {text.companyBefore}{" "}
            <label className="lt-blank">
              <input name="company" maxLength={80} autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
              <small>{text.companyLabel}</small>
            </label>
            . {text.aboutBefore} <strong key={reason.id}>{reason.about}</strong>.
          </p>
          <label className="lt-message">
            <span className="lt-hidden">{text.messageLabel}</span>
            <textarea name="message" required rows={6} maxLength={LIMIT} placeholder={reason.hint} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <div className="lt-foot">
            <p className="lt-sign">
              {text.closing}
              <b data-empty={!name.trim() || undefined}>{name.trim() || text.signature}</b>
            </p>
            <div className="lt-send">
              <button type="submit" className="lt-main"><Mail size={17} aria-hidden="true" /> {text.seal}</button>
              <small>{text.sealNote}</small>
            </div>
          </div>
        </form>
      )}

      <div className="lt-envelope" ref={envelope} aria-hidden="true">
        <p className="lt-from"><small>{text.from}</small>{name.trim() || "\u00a0"}<br />{company.trim()}</p>
        <Stamp reason={reason} key={reason.id} />
        {state === "sealed" && (
          <svg className="lt-postmark" viewBox="0 0 210 100" fill="none" stroke="currentColor" strokeWidth="3">
            <circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="33" strokeWidth="2" />
            <path d="M104 26q13 -10 26 0t26 0t26 0t26 0M106 42q13 -10 26 0t26 0t26 0t26 0M106 58q13 -10 26 0t26 0t26 0t26 0M104 74q13 -10 26 0t26 0t26 0t26 0" />
            <text x="50" y="57" textAnchor="middle" fill="currentColor" stroke="none">{new Intl.DateTimeFormat(text.locale, { day: "2-digit", month: "2-digit" }).format(new Date())}</text>
          </svg>
        )}
        <p className="lt-to"><small>{text.to}</small>{text.address.map((line) => <span key={line}>{line}</span>)}</p>
      </div>
    </div>
  );
}

function Stamp({ reason }: { reason: LetterReason }) {
  return (
    <span className="lt-stamp" data-tone={reason.tone}>
      <span><StampArt name={reason.art} /></span>
      <b>{reason.label}</b>
    </span>
  );
}
