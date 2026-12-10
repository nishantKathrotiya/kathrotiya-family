"use client";
import { useEffect, useState } from "react";
import { wedding } from "./wedding";

const UNITS = [
  { gu: "દિવસ", en: "days", ms: 864e5 },
  { gu: "કલાક", en: "hours", ms: 36e5 },
  { gu: "મિનિટ", en: "minutes", ms: 6e4 },
  { gu: "સેકન્ડ", en: "seconds", ms: 1e3 },
];

export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const t = new Date(wedding.muhurat).getTime();
    const tick = () => setLeft(Math.max(0, t - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  let rest = left ?? 0;
  const parts = UNITS.map((u) => { const n = Math.floor(rest / u.ms); rest -= n * u.ms; return n; });
  return (
    <div className="print-hide mx-auto grid max-w-[26rem] grid-cols-4" data-reveal aria-live="off">
      {UNITS.map((u, i) => (
        <div key={u.en} className={`py-2 ${i ? "border-l border-line" : ""}`}>
          <p className="num text-[min(10vw,2.6rem)] leading-none text-ink">{left === null ? "–" : String(parts[i]).padStart(2, "0")}</p>
          <p className="guj mt-2 text-[0.95rem] text-kumkum">{u.gu}</p>
          <p className="eyebrow text-[0.8rem] text-ink-soft">{u.en}</p>
        </div>
      ))}
    </div>
  );
}

export function RsvpForm() {
  const { bride, groom, rsvp } = wedding;
  const text = `જય શ્રી કૃષ્ણ 🙏\nOK, we will join the wedding of ${bride} & ${groom}.`;
  return (
    <div className="mx-auto mt-12 max-w-[25rem]" data-reveal>
      <a href={`https://wa.me/${rsvp.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="btn btn-primary w-full">
        Send reply on WhatsApp
      </a>
    </div>
  );
}
