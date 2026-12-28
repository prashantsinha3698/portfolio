"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { CodewarsIcon, GitHubIcon, LinkedInIcon } from "@/components/ui/SocialIcons";
import { profile } from "@/data/profile";

const raipurTime = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date());

/** The short way, for anyone who doesn't want to write a letter. It comes first, so nobody has to look for it. */
export default function CopyEmail({ isDe }: { isDe: boolean }) {
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(raipurTime());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 15000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The address is on the page, so it can still be selected.
    }
  };

  return (
    <section className="lt-quick" aria-label={isDe ? "Der kurze Weg" : "The short way"}>
      <p>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <span>
          {isDe ? "Raipur, Indien" : "Raipur, India"}
          {time && (isDe ? `, dort ist es ${time} Uhr` : `, where it's ${time}`)}
        </span>
      </p>
      <div className="lt-ways">
        <button type="button" className="btn-tactile-primary" onClick={copy}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {copied ? (isDe ? "Kopiert" : "Copied") : isDe ? "Adresse kopieren" : "Copy my address"}
        </button>
        <a className="btn-tactile-secondary" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon size={15} /> LinkedIn</a>
        <a className="btn-tactile-secondary" href={profile.github} target="_blank" rel="noopener noreferrer"><GitHubIcon size={15} /> GitHub</a>
        <a className="btn-tactile-secondary" href={profile.codewars} target="_blank" rel="noopener noreferrer"><CodewarsIcon size={15} /> Codewars</a>
      </div>
    </section>
  );
}
