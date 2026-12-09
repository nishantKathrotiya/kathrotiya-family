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
  const { events, bride, groom, rsvp } = wedding;
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(2);
  const [yes, setYes] = useState(true);
  const [picked, setPicked] = useState(events.map((e) => e.id));
  const [note, setNote] = useState("");
  const field = "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-[1.15rem] text-ink placeholder:text-ink-soft/55 outline-none transition-colors focus:border-lotus";

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const list = events.filter((v) => picked.includes(v.id)).map((v) => `• ${v.en} (${v.gu})`);
    const lines = yes
      ? ["જય શ્રી કૃષ્ણ 🙏", `RSVP for the wedding of ${bride} & ${groom}`, "", `Name: ${name}`, `Guests: ${guests}`, "Attending:", ...list, note ? `\n${note}` : ""]
      : ["જય શ્રી કૃષ્ણ 🙏", `${name} will not be able to attend, but sends love and blessings to ${bride} & ${groom}.`, note ? `\n${note}` : ""];
    window.open(`https://wa.me/${rsvp.whatsapp}?text=${encodeURIComponent(lines.join("\n").trim())}`, "_blank", "noopener");
  };

  return (
    <form onSubmit={send} className="mx-auto mt-12 flex max-w-[25rem] flex-col gap-8 rounded-[2px] border border-line bg-cloth-2/70 p-6 shadow-[0_30px_60px_-40px_rgba(90,45,10,.45)]" data-reveal>
      <label className="block">
        <span className="eyebrow text-ink-soft">your name</span>
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
      </label>
      <div className="grid grid-cols-2 rounded-full border border-line p-1">
        {[true, false].map((v) => (
          <button key={String(v)} type="button" onClick={() => setYes(v)} aria-pressed={yes === v}
            className={`min-h-[46px] rounded-full text-[1rem] transition-colors ${yes === v ? "bg-indigo text-cloth-2" : "text-ink-soft hover:text-ink"}`}>
            {v ? "Joyfully accept" : "Regretfully decline"}
          </button>
        ))}
      </div>
      {yes && (
        <>
          <div className="flex items-center justify-between border-b border-line pb-4">
            <span className="eyebrow text-ink-soft">guests, with you</span>
            <div className="flex items-center gap-4">
              <button type="button" aria-label="Fewer guests" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="grid h-10 w-10 place-items-center rounded-full border border-line text-xl">−</button>
              <span className="w-7 text-center text-[1.8rem] font-light tabular-nums">{guests}</span>
              <button type="button" aria-label="More guests" onClick={() => setGuests((g) => Math.min(12, g + 1))} className="grid h-10 w-10 place-items-center rounded-full border border-line text-xl">+</button>
            </div>
          </div>
          <fieldset>
            <legend className="eyebrow text-ink-soft">you will join us for</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {events.map((v) => {
                const on = picked.includes(v.id);
                return (
                  <button key={v.id} type="button" aria-pressed={on}
                    onClick={() => setPicked((p) => (p.includes(v.id) ? p.filter((x) => x !== v.id) : [...p, v.id]))}
                    className={`min-h-[42px] rounded-full border px-4 transition-colors ${on ? "border-lotus bg-lotus/10 text-lotus-deep" : "border-line text-ink-soft"}`}>
                    <span className="guj text-[0.98rem]">{v.gu}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </>
      )}
      <label className="block">
        <span className="eyebrow text-ink-soft">a blessing for the couple</span>
        <textarea className={`${field} min-h-[84px] resize-none`} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-primary w-full">Send reply on WhatsApp</button>
    </form>
  );
}
