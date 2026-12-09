"use client";
import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useInvite, reduced } from "./Invite";
import { doorTop, doorHint } from "./sections";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HOT = { x: 0.49, y: 0.87, w: 0.3, h: 0.085 };
const pct = (v: number) => `${100 * v}%`;
const noise = (a: number, b: number) => { const c = 43758.5453 * Math.sin(127.1 * a + 311.7 * b); return Math.round((c - Math.floor(c)) * 1e3) / 1e3; };
const cur = { backgroundImage: "url(/media/curtain.0f_rb0qrymd-w.jpg)", backgroundSize: "200% 100%" };

export default function Door() {
  const { open, release } = useInvite();
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);
  const petals = useMemo(() => Array.from({ length: 30 }, (_, i) => ({
    x: 100 * noise(i, 1), size: Math.round(14 + 16 * noise(i, 2)), delay: 1.1 * noise(i, 3), dur: 2.6 + 1.6 * noise(i, 4),
    drift: (noise(i, 5) - 0.5) * 120, spin: (noise(i, 6) - 0.5) * 540, hue: noise(i, 7) > 0.35 ? "#e46f93" : "#f3a6bd",
  })), []);

  const { contextSafe } = useGSAP(() => {
    if (reduced()) { gsap.set(".d-curtain", { autoAlpha: 0 }); setReady(true); return; }
    gsap.timeline({ delay: 0.3 })
      .from(".d-top > *", { autoAlpha: 0, y: 12, stagger: 0.12, duration: 1, ease: "power2.out" }, 0)
      .from(".d-stage", { autoAlpha: 0, y: 24, duration: 1.2, ease: "power3.out" }, 0.1)
      .to(".d-curtain-l", { xPercent: -100, scaleX: 0.7, duration: 2.6, ease: "power2.inOut" }, 1.3)
      .to(".d-curtain-r", { xPercent: 100, scaleX: 0.7, duration: 2.6, ease: "power2.inOut" }, 1.3)
      .from(".d-light", { autoAlpha: 0, duration: 2.2, ease: "sine.inOut" }, 1.6)
      .from(".d-hint > *", { autoAlpha: 0, y: 10, stagger: 0.12, duration: 0.9 }, 3.4)
      .add(() => setReady(true), 3.2);
  }, { scope: root });

  const touch = contextSafe(() => {
    if (!ready || busy) return;
    setBusy(true);
    open();
    const done = () => { setGone(true); ScrollTrigger.refresh(); };
    if (reduced()) { release(); gsap.to(root.current, { autoAlpha: 0, duration: 0.4, onComplete: done }); return; }
    gsap.timeline({ onComplete: done })
      .to(".d-halo", { autoAlpha: 0, duration: 0.3 }, 0)
      .to(".d-hint", { autoAlpha: 0, duration: 0.5 }, 0)
      .fromTo(".d-glow", { scale: 0.2, autoAlpha: 0 }, { scale: 1.6, autoAlpha: 1, duration: 1.1, ease: "power2.out" }, 0)
      .to(".d-glow", { scale: 14, duration: 2.2, ease: "power2.in" }, 0.9)
      .to(".d-petal", { y: () => 1.25 * window.innerHeight, x: (i) => petals[i].drift, rotate: (i) => petals[i].spin, duration: (i) => petals[i].dur, delay: (i) => petals[i].delay, ease: "none" }, 0.1)
      .to(".d-top, .d-stage", { autoAlpha: 0, duration: 1.2, ease: "sine.inOut" }, 1.5)
      .add(release, 2.7)
      .to(root.current, { autoAlpha: 0, duration: 1.1, ease: "sine.inOut" }, 2.8);
  });

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[90] flex flex-col items-center justify-between overflow-hidden px-5 pb-[3.5svh] pt-[4.5svh]"
      style={{ background: "radial-gradient(120% 80% at 50% 45%, #fffaf0 0%, #f8ecd6 60%, #f0dfc1 100%)" }}
      aria-label="Shrinathji darshan. Touch His feet to open the invitation.">
      <div className="d-top text-center" dangerouslySetInnerHTML={{ __html: doorTop }} />
      <div className="d-stage relative aspect-[2/3] w-[min(84vw,46svh,440px)]">
        <div className="d-light pointer-events-none absolute -inset-[18%] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,214,140,.55), rgba(255,214,140,0) 72%)" }} />
        <div className="absolute inset-0 overflow-hidden rounded-[3px] shadow-[0_30px_60px_-28px_rgba(80,40,20,.55)] ring-1 ring-gold/60">
          <img alt="Shrinathji" className="object-cover" style={{ position: "absolute", height: "100%", width: "100%", left: 0, top: 0 }} src="/media/shrinathji.1ysp2qwv74t6n.jpg" />
          <div className="d-curtain d-curtain-l absolute inset-y-0 left-0 w-1/2 origin-left" style={{ ...cur, backgroundPosition: "0% 0%", boxShadow: "8px 0 18px -6px rgba(40,0,0,.5)" }} />
          <div className="d-curtain d-curtain-r absolute inset-y-0 right-0 w-1/2 origin-right" style={{ ...cur, backgroundPosition: "100% 0%", boxShadow: "-8px 0 18px -6px rgba(40,0,0,.5)" }} />
        </div>
        <button type="button" onClick={touch} disabled={!ready} aria-label="Touch Shrinathji's feet to open the invitation"
          className="absolute z-10 grid place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold"
          style={{ left: pct(HOT.x - HOT.w / 2), top: pct(HOT.y - HOT.h / 2), width: pct(HOT.w), height: pct(HOT.h), cursor: ready ? "pointer" : "default" }}>
          {ready && [0, 1].map((i) => (
            <span key={i} className="d-halo absolute inset-0 rounded-full border-[3px] border-[#f6cc5e]"
              style={{ boxShadow: "0 0 22px 4px rgba(246,204,94,.85), inset 0 0 16px rgba(255,236,170,.7)", animation: `halo 2.4s ease-out ${1.2 * i}s infinite` }} />
          ))}
        </button>
        <span className="d-glow pointer-events-none absolute z-20 block aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
          style={{ left: pct(HOT.x), top: pct(HOT.y), background: "radial-gradient(closest-side, #fffaf0 0%, #ffe6a6 35%, rgba(255,214,140,.5) 60%, rgba(255,214,140,0) 100%)" }} />
      </div>
      <div className="d-hint text-center" dangerouslySetInnerHTML={{ __html: doorHint }} />
      <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
        {petals.map((p, i) => (
          <svg key={i} className="d-petal absolute" viewBox="0 0 20 32" width={p.size} height={1.6 * p.size} style={{ left: `${p.x}%`, top: -60 }}>
            <path d="M10 1C16 9 17 21 10 31C3 21 4 9 10 1Z" fill={p.hue} />
            <path d="M10 5V28" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" />
          </svg>
        ))}
      </div>
    </div>
  );
}
