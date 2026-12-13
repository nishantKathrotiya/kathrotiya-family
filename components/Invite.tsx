"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import SplitText from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import Door from "./Door";
import { Countdown, RsvpForm } from "./Forms";
import * as mainSections from "./sections";

export type Sections = Record<"top" | "muhuratA" | "muhuratB" | "events" | "family" | "rsvpA" | "rsvpB" | "closing", string>;
type Props = { sections?: Sections; countdownTo?: string; rsvpText?: string; tightDate?: boolean };

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Ctx = { opened: boolean; settled: boolean; open: () => void; release: () => void; lenis: Lenis | null; musicOn: boolean; musicAvailable: boolean; toggleMusic: () => void };
const InviteCtx = createContext<Ctx | null>(null);
export const useInvite = () => {
  const c = useContext(InviteCtx);
  if (!c) throw new Error("useInvite must be used inside Invite");
  return c;
};

const Html = ({ html }: { html: string }) => <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
const strip = (h: string) => h.replace(/^<section[^>]*>/, "").replace(/<\/section>$/, "");

function useScrollAnimations(settled: boolean) {
  // tint / backdrop / reveal / write / lines
  useGSAP(() => {
    const rm = reduced();
    const invite = document.getElementById("invite")!;
    const layers = gsap.utils.toArray<HTMLElement>(".backdrop-layer");
    let cur = 0, tint = "", art = "";
    const update = () => {
      const mid = window.innerHeight * 0.5;
      const at = (attr: string) => gsap.utils.toArray<HTMLElement>(`[${attr}]`).find((el) => { const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
      const t = at("data-tint")?.dataset.tint;
      if (t && t !== tint) { tint = t; gsap.to(invite, { backgroundColor: t, duration: rm ? 0 : 1.2, ease: "sine.inOut", overwrite: true }); }
      const a = at("data-art")?.dataset.art;
      if (a && a !== art) {
        art = a;
        const next = layers[1 - cur];
        next.style.backgroundImage = `url(${a})`;
        gsap.to(next, { opacity: 1, duration: rm ? 0 : 1.6, ease: "sine.inOut", overwrite: true });
        gsap.to(layers[cur], { opacity: 0, duration: rm ? 0 : 1.6, ease: "sine.inOut", overwrite: true });
        cur = 1 - cur;
      }
    };
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    update();
    if (rm) return;

    gsap.set("[data-reveal]", { opacity: 0, y: 26 });
    ScrollTrigger.batch("[data-reveal]", { start: "top 84%", onEnter: (e) => gsap.to(e, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "power3.out", overwrite: true }) });
    // "ink" write-on: calligraphy is revealed by a soft mask sweep
    const ink = "linear-gradient(90deg, #000 calc(var(--ink) - 22%), transparent var(--ink))";
    gsap.set("[data-write]", { "--ink": "0%", maskImage: ink, WebkitMaskImage: ink, filter: "blur(2px)", y: 8 });
    ScrollTrigger.batch("[data-write]", { start: "top 86%", onEnter: (e) => gsap.to(e, { "--ink": "125%", filter: "blur(0px)", y: 0, duration: 2.4, stagger: 0.35, delay: 0.15, ease: "sine.inOut", clearProps: "maskImage,WebkitMaskImage,filter" }) });

    let splits: SplitText[] = [];
    document.fonts.ready.then(() => {
      splits = gsap.utils.toArray<HTMLElement>("[data-lines]").map((el) =>
        SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line-mask", autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.4, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } }) }));
      ScrollTrigger.refresh();
    });
    return () => splits.forEach((s) => s.revert());
  }, []);

  // hero (waits for the door)
  useGSAP(() => {
    if (reduced()) return;
    if (!settled) {
      gsap.set(".hero-fade", { autoAlpha: 0, y: 14 });
      gsap.set(".hero-write", { clipPath: "inset(-10% 100% -10% 0%)" });
      gsap.set(".hero-img", { scale: 1.12 });
      return;
    }
    const hero = document.querySelector(".hero")!;
    gsap.timeline()
      .to(".hero-img", { scale: 1, duration: 3.2, ease: "power2.out" }, 0)
      .to(".hero-fade", { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.12, ease: "power3.out" }, 0.2)
      .to(".hero-write", { clipPath: "inset(-10% 0% -10% 0%)", clearProps: "clipPath", duration: 1.5, stagger: 0.35, ease: "power2.inOut" }, 0.45);
    gsap.to(".hero-copy", { y: -70, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-pan", { yPercent: 7, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }, { dependencies: [settled] });

  // everything below the hero
  useGSAP(() => {
    if (reduced()) return;

    // invocation
    const g = { trigger: ".g-ganesh", start: "top 82%" };
    gsap.from(".g-ganesh", { y: 40, autoAlpha: 0, duration: 1.6, ease: "power3.out", scrollTrigger: g });
    gsap.from(".g-glow", { scale: 0.4, autoAlpha: 0, duration: 2.2, ease: "power2.out", scrollTrigger: g });
    gsap.from(".g-lotus-l", { xPercent: -50, rotate: -20, autoAlpha: 0, duration: 1.6, delay: 0.3, ease: "power3.out", scrollTrigger: g });
    gsap.from(".g-lotus-r", { xPercent: 50, rotate: 20, autoAlpha: 0, duration: 1.6, delay: 0.3, ease: "power3.out", scrollTrigger: g });
    gsap.timeline({ scrollTrigger: { trigger: ".s-panel", start: "top 85%", end: "center 55%", scrub: 1 } })
      .fromTo(".s-panel .painting-reveal", { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut" }, 0)
      .fromTo(".s-panel .painting-img", { scale: 1.2 }, { scale: 1, ease: "power2.out" }, 0);
    gsap.fromTo(".g-swans", { scaleX: 1.25, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: ".g-swans", start: "top 92%", end: "top 65%", scrub: 1 } });

    // couple
    for (const who of ["bride", "groom"]) {
      const b = `.person-${who}`;
      gsap.timeline({ scrollTrigger: { trigger: b, start: "top 85%", end: "top 35%", scrub: 1 } })
        .fromTo(`${b} .painting-reveal`, { clipPath: "inset(30% 12% 0% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" }, 0)
        .fromTo(`${b} .painting-img`, { scale: 1.25 }, { scale: 1, ease: "power2.out" }, 0)
        .fromTo(`${b} .p-deco`, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "power2.out" }, 0.35);
    }

    // muhurat
    gsap.fromTo(".m-lotus", { yPercent: 45 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".m-lotus", start: "top bottom", end: "bottom bottom", scrub: true } });
    gsap.timeline({ scrollTrigger: { trigger: ".m-bloom", start: "top 80%", end: "bottom 45%", scrub: 1 } })
      .fromTo(".m-bud", { scale: 1, autoAlpha: 1 }, { scale: 1.15, autoAlpha: 0, ease: "power1.in" }, 0)
      .fromTo(".m-open", { scale: 0.35, autoAlpha: 0, rotate: -8 }, { scale: 1, autoAlpha: 1, rotate: 0, ease: "power2.out" }, 0.15);

    // events
    gsap.fromTo(".e-sun", { yPercent: 55, scale: 0.8, autoAlpha: 0 }, { yPercent: 0, scale: 1, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: ".e-scene", start: "top 95%", end: "center 45%", scrub: 1 } });
    gsap.fromTo(".e-glow", { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: ".e-scene", start: "top 80%", end: "center 45%", scrub: 1 } });
    gsap.timeline({ scrollTrigger: { trigger: ".e-scene", start: "top 72%", once: true } })
      .from(".e-ground", { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0)
      .from(".e-banana", { scaleY: 0.55, autoAlpha: 0, duration: 1.5, stagger: 0.18, ease: "power3.out", transformOrigin: "50% 100%" }, 0.2)
      .from(".e-ele", { autoAlpha: 0, y: 26, scale: 0.94, duration: 1.8, ease: "power3.out", transformOrigin: "50% 100%" }, 0.55)
      .add(() => {
        gsap.to(".e-ele", { scaleY: 1.012, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut", transformOrigin: "50% 100%" });
        gsap.to(".e-banana", { rotate: 1.4, duration: 4.2, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 1.1, transformOrigin: "50% 100%" });
      });
    gsap.utils.toArray<HTMLElement>("#events article").forEach((art) => {
      const q = gsap.utils.selector(art);
      gsap.timeline({ scrollTrigger: { trigger: q(".painting")[0], start: "top 88%", end: "center 55%", scrub: 1 } })
        .fromTo(q(".painting-reveal"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" }, 0)
        .fromTo(q(".painting-img"), { scale: 1.22, yPercent: 6 }, { scale: 1, yPercent: 0, ease: "power2.out" }, 0)
        .fromTo(q(".painting"), { y: 40 }, { y: 0, ease: "power2.out" }, 0);
    });

    // closing
    gsap.fromTo(".k-img", { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".k-scene", start: "top bottom", end: "bottom bottom", scrub: true } });
    gsap.to("#k-turb", { attr: { baseFrequency: "0.016 0.09" }, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.from(".k-copy > *", { y: 30, autoAlpha: 0, stagger: 0.14, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".k-copy", start: "top 80%" } });
    gsap.set(".k-cow-l", { xPercent: -135 });
    gsap.set(".k-cow-r", { xPercent: 135 });
    gsap.timeline({ scrollTrigger: { trigger: ".k-bank", start: "top 95%", once: true } })
      .from(".k-end", { yPercent: 30, autoAlpha: 0, duration: 1.8, ease: "power3.out" }, 0)
      .to(".k-cow-l", { xPercent: 0, duration: 3.6, ease: "power2.out" }, 0.2)
      .to(".k-cow-r", { xPercent: 0, duration: 3.6, ease: "power2.out" }, 0.45)
      .fromTo(".k-step", { y: 0, rotate: 0 }, { y: -4, rotate: (i) => (i ? -0.9 : 0.9), duration: 0.38, repeat: 7, yoyo: true, ease: "sine.inOut" }, 0.2)
      .to(".k-step", { y: 0, rotate: 0, duration: 0.5, ease: "sine.out" }, 3.24)
      .add(() => { gsap.to(".k-step", { scaleY: 1.012, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.9, transformOrigin: "50% 100%" }); });
    gsap.fromTo(".sign", { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% 0% -20% 0%)", clearProps: "clipPath", duration: 1.6, stagger: 0.45, ease: "power2.inOut", scrollTrigger: { trigger: ".k-foot", start: "top 70%" } });
  }, []);
}

function Page({ sections: s = mainSections, countdownTo, rsvpText, tightDate }: Props) {
  const { settled } = useInvite();
  useScrollAnimations(settled);
  return (
    <>
      <main id="invite" className="cloth relative mx-auto w-full max-w-[520px] overflow-x-clip md:shadow-[0_0_90px_-20px_rgba(60,40,60,.35)]">
        <Html html={s.top} />
        <section data-tint="#fbf3e3" className={`relative overflow-hidden px-7 text-center ${tightDate ? "pt-0" : "pt-24"}`}>
          <Html html={strip(s.muhuratA)} />
          <Countdown to={countdownTo} />
          <Html html={strip(s.muhuratB)} />
        </section>
        <Html html={s.events} />
        <Html html={s.family} />
        <section id="rsvp" data-tint="#fbf3e3" className="relative px-6 py-24">
          <Html html={strip(s.rsvpA)} />
          <RsvpForm text={rsvpText} />
          <Html html={strip(s.rsvpB)} />
        </section>
        <Html html={s.closing} />
      </main>
      <div className="fixed inset-0 -z-10 hidden overflow-hidden md:block" aria-hidden="true">
        {[0, 1].map((i) => <div key={i} className="backdrop-layer absolute inset-[-8%] bg-cover bg-center opacity-0" style={{ filter: "blur(36px) saturate(0.85)" }} />)}
        <div className="absolute inset-0 bg-[#f3e6cc]/55" />
      </div>
      <Door />
      <MusicToggle />
    </>
  );
}

function MusicToggle() {
  const { settled, musicOn, musicAvailable, toggleMusic } = useInvite();
  if (!settled || !musicAvailable) return null;
  return (
    <button type="button" onClick={toggleMusic} aria-label={musicOn ? "Pause music" : "Play music"}
      className="fixed bottom-5 right-5 z-50 grid h-12 w-12 place-items-center rounded-full border border-line bg-cloth-2/85 shadow-[0_10px_30px_-12px_rgba(70,35,10,.5)] backdrop-blur">
      <span className="flex h-4 items-end gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="w-[3px] rounded-full bg-lotus-deep" style={{ height: musicOn ? "100%" : "30%", animation: musicOn ? `eq 0.${7 + i}s ease-in-out ${0.12 * i}s infinite alternate` : "none" }} />
        ))}
      </span>
    </button>
  );
}

export default function Invite(props: Props) {
  const [opened, setOpened] = useState(false);
  const [settled, setSettled] = useState(false);
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [musicAvailable, setMusicAvailable] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.classList.add("is-locked");
    const l = new Lenis({ autoRaf: false, lerp: reduced() ? 1 : 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.15 });
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    l.stop();
    setLenis(l);
    return () => { gsap.ticker.remove(tick); l.destroy(); };
  }, []);

  useEffect(() => {
    const a = new Audio("/audio/Ramayan-mangal-rang.mp3");
    a.loop = true; a.preload = "auto"; a.volume = 0;
    a.addEventListener("canplaythrough", () => setMusicAvailable(true), { once: true });
    a.addEventListener("error", () => setMusicAvailable(false), { once: true });
    audio.current = a;
    return () => { a.pause(); audio.current = null; };
  }, []);

  const fade = useCallback((v: number) => {
    const a = audio.current;
    if (a) gsap.to(a, { volume: v, duration: v > 0 ? 2.5 : 0.8, ease: "sine.inOut", onComplete: () => { if (v === 0) a.pause(); } });
  }, []);
  const play = useCallback(() => { audio.current?.play().then(() => { setMusicOn(true); fade(0.75); }).catch(() => setMusicOn(false)); }, [fade]);
  const open = useCallback(() => { if (!opened) { play(); setOpened(true); } }, [opened, play]);
  // slow auto-scroll after the door opens; pauses on any user input, resumes after 5s idle
  useEffect(() => {
    if (!settled || !lenis || reduced()) return;
    const SPEED = 45; // px per second
    let resumeAt = performance.now() + 3000, pos = -1, last = performance.now(), id = 0;
    const pause = () => { resumeAt = performance.now() + 5000; pos = -1; };
    const off = lenis.on("virtual-scroll", pause);
    const evs = ["pointerdown", "touchstart", "keydown"] as const;
    evs.forEach((e) => window.addEventListener(e, pause, { passive: true }));
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (now > resumeAt && lenis.scroll < lenis.limit - 1) {
        if (pos < 0) pos = lenis.scroll;
        pos += SPEED * dt;
        lenis.scrollTo(pos, { immediate: true });
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); off(); evs.forEach((e) => window.removeEventListener(e, pause)); };
  }, [settled, lenis]);

  const release = useCallback(() => { document.documentElement.classList.remove("is-locked"); lenis?.start(); setSettled(true); }, [lenis]);
  const toggleMusic = useCallback(() => { if (musicOn) { fade(0); setMusicOn(false); } else play(); }, [musicOn, fade, play]);

  return (
    <InviteCtx.Provider value={{ opened, settled, open, release, lenis, musicOn, musicAvailable, toggleMusic }}>
      <Page {...props} />
    </InviteCtx.Provider>
  );
}
