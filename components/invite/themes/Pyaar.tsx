"use client";

// Pyaar — a lost Bollywood premiere. Layers (back to front):
// mustard paper · far folk flowers · red title · sepia couple · near flowers · UI.

import { useRef, useState } from "react";
import { FolkFlower, Leaf, scallopPath } from "@/components/poster/kit";
import { directionsUrl, dots, longDate, shortDate } from "@/lib/invite/data";
import type { InviteData } from "@/lib/invite/types";
import { cx } from "@/lib/util";
import { DEMO_RSVP_NOTE, gsap, GrainOverlay, Lightbox, MusicToggle, ScrollCue, useInviteActions, useLightbox, useMotion, useRsvp } from "../engine";

const C = { mustard: "#E6AE47", deep: "#D3952F", red: "#B3211C", ink: "#3A1F12", blue: "#4C83C3", cream: "#F2E3C3", teal: "#3E7C67", ticket: "#F7EBCF" };
const title = { fontFamily: "'Yatra One'" } as const;
const print = { fontFamily: "'Old Standard TT'", fontWeight: 700 } as const;
const italic = { fontFamily: "'Old Standard TT'", fontStyle: "italic" } as const;

const PALETTES: [string, string, string][] = [
  [C.red, C.cream, C.blue],
  [C.blue, C.cream, C.red],
  [C.cream, C.red, C.teal],
  [C.red, C.mustard, C.ink],
];

/** One flat screen-printed folk flower, as its own element so it can move independently. */
function Bloom({ i = 0, petals = 6, className, style }: { i?: number; petals?: number; className?: string; style?: React.CSSProperties }) {
  const [c1, c2, c3] = PALETTES[i % PALETTES.length];
  return (
    <svg viewBox="-62 -62 124 124" className={className} style={style} aria-hidden>
      <FolkFlower x={0} y={0} s={58} petals={petals} c1={c1} c2={c2} c3={c3} />
    </svg>
  );
}

function Sprig({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="-40 -80 80 90" className={className} style={style} aria-hidden>
      <Leaf x={0} y={0} s={70} rot={-24} c={C.teal} vein={C.cream} />
      <Leaf x={4} y={0} s={52} rot={30} c={C.teal} vein={C.cream} />
    </svg>
  );
}

// far flowers (behind everything) and near flowers (in front of the couple), in % of the hero
const FAR = [
  { x: -6, y: 8, s: 30, i: 1 }, { x: 74, y: 4, s: 34, i: 0 }, { x: 84, y: 30, s: 22, i: 2 }, { x: -8, y: 34, s: 24, i: 3 },
  { x: 60, y: 46, s: 18, i: 2 }, { x: 4, y: 58, s: 20, i: 0 }, { x: 88, y: 58, s: 26, i: 1 }, { x: 40, y: -6, s: 16, i: 3 },
];
const NEAR = [
  { x: -10, y: 80, s: 38, i: 0, p: 6 }, { x: 18, y: 90, s: 24, i: 1, p: 8 }, { x: 78, y: 84, s: 34, i: 2, p: 6 }, { x: 92, y: 70, s: 20, i: 3, p: 5 },
];

/** Sprocket holes along a film edge. */
const SPROCKETS = {
  backgroundImage: `repeating-linear-gradient(90deg, ${C.cream} 0 9px, transparent 9px 22px)`,
  backgroundSize: "22px 7px",
} as const;

const letters = (s: string) => [...s].map((ch, i) => (
  <span key={i} data-py="char" className="inline-block whitespace-pre">
    {ch}
  </span>
));

export function Pyaar({ inv }: { inv: InviteData }) {
  const root = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv);
  const act = useInviteActions(inv);
  const [open, setOpen] = useState<string | null>(null);
  const serial = (inv.a.length * 97 + inv.b.length * 13 + 214) % 10000;
  const gallery = inv.story.gallery;
  const box = useLightbox(gallery);

  // The story so far — film frames drop onto the storyboard
  useMotion(root, () => {
    gsap.from("[data-py='s-head'] > *", { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-py='s-head']", start: "top 85%" } });
    gsap.utils.toArray<HTMLElement>("[data-py='scene']").forEach((el, i) => {
      const t = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 84%" } });
      t.from(el.querySelector("[data-py='frame']"), { y: 70, rotate: i % 2 ? 7 : -7, opacity: 0, duration: 1, ease: "back.out(1.6)" })
        .from(el.querySelectorAll("[data-py='cap']"), { x: i % 2 ? -30 : 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, "<0.25");
    });
    gsap.from("[data-py='bts'] button", { y: 30, opacity: 0, duration: 0.7, stagger: 0.07, ease: "back.out(1.6)", scrollTrigger: { trigger: "[data-py='bts']", start: "top 85%" } });
  }, [inv.story.moments.length, gallery.length]);

  useMotion(root, () => {
    // Fold 1 — the reel starts
    const tl = gsap.timeline({ defaults: { ease: "back.out(1.7)" } });
    tl.from("[data-py='far']", { scale: 0, rotate: -90, duration: 1.1, stagger: 0.06 })
      .from("[data-py='credit']", { y: -20, opacity: 0, duration: 0.6, ease: "power2.out" }, "<0.2")
      .from("[data-py='char']", { y: 70, rotate: () => gsap.utils.random(-28, 28), opacity: 0, duration: 0.8, stagger: 0.045 }, "<0.25")
      .fromTo("[data-py='reel']", { clipPath: "inset(48% 0% 48% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power3.inOut" }, "<0.3")
      .fromTo("[data-py='reel']", { filter: "brightness(2.2) contrast(0.6)" }, { filter: "brightness(1) contrast(1)", duration: 1.4, ease: "steps(9)" }, "<")
      .from("[data-py='near']", { y: 120, rotate: 60, opacity: 0, duration: 1.2, stagger: 0.08 }, "<0.4")
      .from("[data-py='sticker']", { scale: 0, rotate: -120, duration: 0.9, ease: "back.out(2.4)" }, "<0.3")
      .from("[data-py='tag'], [data-cue], [data-py='music']", { opacity: 0, duration: 0.8, ease: "none" }, "<0.2");

    // flowers keep breathing: slow spin + float, each at its own pace
    gsap.utils.toArray<HTMLElement>("[data-py='spin']").forEach((el, i) => {
      gsap.to(el, { rotate: i % 2 ? -360 : 360, duration: 60 + i * 9, ease: "none", repeat: -1 });
      gsap.to(el, { y: i % 2 ? 10 : -10, duration: 3 + (i % 4), ease: "sine.inOut", yoyo: true, repeat: -1 });
    });

    // parallax: four depths
    const st = { trigger: "[data-py='hero']", start: "top top", end: "bottom top", scrub: 0.5 };
    gsap.to("[data-py='layer-far']", { yPercent: -10, ease: "none", scrollTrigger: st });
    gsap.to("[data-py='layer-title']", { yPercent: -35, ease: "none", scrollTrigger: st });
    gsap.to("[data-py='layer-couple']", { yPercent: 6, ease: "none", scrollTrigger: st });
    gsap.to("[data-py='layer-near']", { yPercent: -45, ease: "none", scrollTrigger: st });
    gsap.to("[data-cue]", { opacity: 0, ease: "none", scrollTrigger: { ...st, end: "40% top" } });

    // Fold 2 — showtimes roll in; separator flowers turn as you scroll
    gsap.from("[data-py='f2'] > *", { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-py='f2']", start: "top 82%" } });
    gsap.utils.toArray<HTMLElement>("[data-py='show']").forEach((el, i) => {
      gsap.from(el, { x: i % 2 ? 50 : -50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    gsap.utils.toArray<HTMLElement>("[data-py='sep'] svg").forEach((el, i) => {
      gsap.fromTo(el, { rotate: -90 + i * 20 }, { rotate: 180 + i * 20, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Fold 3 — the ticket slides out of the booth window
    gsap.from("[data-py='ticket']", { y: 90, rotate: -6, opacity: 0, duration: 1.1, ease: "back.out(1.4)", scrollTrigger: { trigger: "[data-py='ticket']", start: "top 88%" } });
  });

  // booking confirmed: the stub tears off and the ticket gets stamped
  useMotion(root, () => {
    if (!rsvp.done) return;
    gsap.timeline()
      .to("[data-py='stub']", { rotate: 9, y: 36, x: 12, duration: 0.5, ease: "power2.in" })
      .to("[data-py='stub']", { opacity: 0.0, y: 140, rotate: 24, duration: 0.6, ease: "power1.in" })
      .from("[data-py='booked']", { scale: 2.6, rotate: -30, opacity: 0, duration: 0.45, ease: "power4.in" }, "-=0.2")
      .to("[data-py='ticket']", { y: 4, duration: 0.06, yoyo: true, repeat: 3 });
  }, [rsvp.done]);

  // a gentle 3D tilt while the guest fills in the ticket
  const tilt = (e: React.PointerEvent) => {
    if (!ticket.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ticket.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ticket.current, { rotateY: px * 6, rotateX: -py * 6, duration: 0.6, ease: "power2.out" });
  };
  const untilt = () => ticket.current && gsap.to(ticket.current, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "power2.out" });

  return (
    <div ref={root} className="invite-root" style={{ background: C.mustard, color: C.ink }}>
      <GrainOverlay opacity={0.26} />
      <div data-py="music" className="fixed right-4 top-4 z-50">
        <MusicToggle
          src={inv.music}
          className="flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-[12px]"
          label={(on) => (on ? "Music on" : "Play music")}
        />
      </div>

      {/* ───────────── Fold 1 · Love, Now Showing ───────────── */}
      <section data-py="hero" className="relative h-[100dvh] min-h-[620px] overflow-hidden">
        <div className="absolute inset-0" style={{ background: `radial-gradient(110% 70% at 50% 40%, #F2C766 0%, ${C.mustard} 55%, ${C.deep} 100%)` }} />
        {/* layer: far flowers */}
        <div data-py="layer-far" className="absolute inset-0">
          {FAR.map((f, i) => (
            <div key={i} data-py="far" className="absolute" style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.s}vmin` }}>
              <div data-py="spin" className="will-change-transform">
                <Bloom i={f.i} petals={i % 3 ? 6 : 8} className="w-full" />
              </div>
            </div>
          ))}
          <Sprig className="absolute left-[40%] top-[64%] w-[10vmin] -rotate-12 opacity-90" />
          <Sprig className="absolute right-[20%] top-[40%] w-[9vmin] rotate-45 opacity-90" />
        </div>

        {/* layer: credit + title */}
        <div data-py="layer-title" className="absolute inset-x-0 top-0 px-5 pt-[5dvh] md:px-[7vw]">
          <div data-py="credit" className="max-w-[60%]">
            <p className="text-[clamp(18px,5vw,28px)] leading-none" style={title}>
              {inv.a} · {inv.b}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-px w-10" style={{ background: C.ink }} />
              <Bloom i={2} className="h-3 w-3" />
              <span className="h-px w-10" style={{ background: C.ink }} />
            </div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.14em]" style={print}>
              {longDate(inv.date)} · {[inv.venue, inv.city].filter(Boolean).join(", ")}
            </p>
          </div>
          <h1
            className="mt-[3dvh] text-[clamp(64px,21vw,210px)] leading-[0.86] md:max-w-[52%] md:text-[min(10vw,19dvh)]"
            style={{ ...title, color: C.red, textShadow: `0.035em 0.035em 0 rgba(58,31,18,0.45), -1px -1px 0 ${C.cream}, 1px -1px 0 ${C.cream}, -1px 1px 0 ${C.cream}, 1px 1px 0 ${C.cream}` }}
            aria-label={`${inv.a} & ${inv.b}`}
          >
            <span className="block -rotate-2">{letters(inv.a)}</span>
            <span className="block -rotate-2 pl-[8vw]">{letters(`& ${inv.b}`)}</span>
          </h1>
          <p data-py="tag" className="mt-2 text-right text-[clamp(18px,5vw,30px)] leading-tight md:mt-4 md:max-w-[46%] md:text-right" style={title}>
            {inv.tagline}
          </p>
        </div>

        {/* layer: the couple, revealed like a film frame */}
        <div data-py="layer-couple" className="absolute inset-x-0 bottom-0 flex justify-center md:justify-end md:pr-[3vw]">
          {inv.portrait && (
            <div data-py="reel" className="relative w-[118vw] max-w-none md:w-[min(50vw,min(820px,120dvh))]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={inv.portrait} alt={`${inv.a} and ${inv.b}`} className="block w-full" style={{ filter: "sepia(0.55) contrast(1.05)" }} draggable={false} />
            </div>
          )}
        </div>

        {/* layer: near flowers + sticker */}
        <div data-py="layer-near" className="pointer-events-none absolute inset-0">
          {NEAR.map((f, i) => (
            <div key={i} data-py="near" className="absolute" style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.s}vmin` }}>
              <div data-py="spin" className="will-change-transform">
                <Bloom i={f.i} petals={f.p} className="w-full" />
              </div>
            </div>
          ))}
          <div data-py="sticker" className="absolute right-[5vw] top-[48dvh] w-[24vmin] max-w-[150px] rotate-12 md:left-[34vw] md:right-auto md:top-[66dvh]">
            <svg viewBox="-60 -60 120 120" className="w-full" aria-hidden>
              <path d={scallopPath(56, 20)} fill={C.red} />
              <circle r="44" fill="none" stroke={C.cream} strokeWidth="1.5" strokeDasharray="3 3" />
              <text y="-12" textAnchor="middle" fontSize="11" fill={C.cream} style={print} letterSpacing="2">
                IN CINEMAS
              </text>
              <text y="12" textAnchor="middle" fontSize="20" fill={C.cream} style={title}>
                {dots(inv.date)}
              </text>
              <text y="30" textAnchor="middle" fontSize="9" fill={C.cream} style={print} letterSpacing="1.5">
                {(inv.city || "").toUpperCase()}
              </text>
            </svg>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-4 flex justify-center">
          <ScrollCue color={C.cream} label="Roll the film" />
        </div>
      </section>

      {/* ───────────── The Story So Far · storyboard + behind the scenes ───────────── */}
      {(inv.story.moments.length > 0 || gallery.length > 0) && (
        <section className="relative overflow-hidden px-5 pb-[8dvh] pt-[10dvh] md:px-[8vw]" style={{ background: `linear-gradient(${C.deep}, ${C.mustard} 18%)` }}>
          <div data-py="s-head" className="mx-auto max-w-[920px]">
            <p className="text-[11px] uppercase tracking-[0.3em]" style={print}>
              Scenes from a love story, in order of appearance
            </p>
            <h2 className="mt-2 text-[clamp(58px,18vw,140px)] leading-[0.85]" style={{ ...title, color: C.red, textShadow: `0.04em 0.04em 0 rgba(58,31,18,0.35)` }}>
              {inv.story.title}
            </h2>
          </div>

          <ol className="mx-auto mt-10 max-w-[920px] space-y-14 md:space-y-20">
            {inv.story.moments.map((m, i) => (
              <li key={m.id} data-py="scene" className={cx("grid items-center gap-5 md:grid-cols-[1.15fr_1fr] md:gap-12", i % 2 === 1 && "md:grid-cols-[1fr_1.15fr]")}>
                {/* a film frame: sprockets top and bottom */}
                <div data-py="frame" className={cx("relative", i % 2 === 1 && "md:order-2")} style={{ background: "#2B1810", padding: "18px 12px", boxShadow: `8px 8px 0 ${C.red}` }}>
                  <span className="absolute inset-x-3 top-[5px] h-[7px]" style={SPROCKETS} aria-hidden />
                  <span className="absolute inset-x-3 bottom-[5px] h-[7px]" style={SPROCKETS} aria-hidden />
                  {m.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.photo} alt={m.title} loading="lazy" className="block aspect-[4/3] w-full object-cover" style={{ filter: "sepia(0.65) contrast(1.05) brightness(1.02)" }} />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center" style={{ background: C.cream }}>
                      <Bloom i={i} className="w-1/3" />
                    </div>
                  )}
                  <span className="absolute -left-3 -top-4 rotate-[-8deg] px-2 py-1 text-[11px] tracking-[0.2em]" style={{ ...print, background: C.red, color: C.cream }}>
                    SCENE {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className={cx(i % 2 === 1 && "md:order-1 md:text-right")}>
                  <p data-py="cap" className="text-[12px] uppercase tracking-[0.25em]" style={{ ...print, color: C.red }}>
                    {m.when}
                  </p>
                  <h3 data-py="cap" className="mt-1 text-[clamp(34px,9.5vw,58px)] leading-[0.95]" style={{ ...title, color: C.ink }}>
                    {m.title}
                  </h3>
                  <p data-py="cap" className={cx("mt-3 max-w-md text-[clamp(17px,4.5vw,20px)] leading-snug", i % 2 === 1 && "md:ml-auto")} style={italic}>
                    {m.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {gallery.length > 0 && (
            <div className="mx-auto mt-16 max-w-[1100px]">
              <div className="flex items-end justify-between gap-3">
                <h3 className="text-[clamp(34px,9vw,60px)] leading-none" style={{ ...title, color: C.red }}>
                  Behind the scenes
                </h3>
                <span className="text-[11px] uppercase tracking-[0.2em]" style={print}>
                  Swipe · tap to enlarge
                </span>
              </div>
              {/* a horizontal strip of film */}
              <div data-py="bts" className="relative -mx-5 mt-4 md:mx-0" style={{ background: "#2B1810" }}>
                <span className="absolute inset-x-0 top-[6px] h-[7px]" style={SPROCKETS} aria-hidden />
                <span className="absolute inset-x-0 bottom-[6px] h-[7px]" style={SPROCKETS} aria-hidden />
                <div className="flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 py-[22px]" style={{ scrollbarWidth: "none" }}>
                  {gallery.map((g, i) => (
                    <button key={g + i} onClick={() => box.open(i)} className="w-[46vw] max-w-[210px] shrink-0 snap-start" aria-label={`Open photo ${i + 1}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={g} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover transition duration-300 hover:brightness-110" style={{ filter: "sepia(0.6) contrast(1.05)" }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <Lightbox box={box} photos={gallery} bg="rgba(43,24,16,0.96)" fg={C.cream} filter="sepia(0.6) contrast(1.05)" />
        </section>
      )}

      {/* ───────────── Fold 2 · The Showtimes ───────────── */}
      <section className="relative px-5 pb-[12dvh] pt-[10dvh] md:px-[8vw]" style={{ background: C.mustard }}>
        <div data-py="f2" className="mx-auto max-w-[880px]">
          <p className="text-[11px] uppercase tracking-[0.3em]" style={print}>
            Now playing at {inv.venue}
            {inv.city ? `, ${inv.city}` : ""}
          </p>
          <h2 className="mt-2 text-[clamp(64px,20vw,150px)] leading-[0.85]" style={{ ...title, color: C.red, textShadow: `0.04em 0.04em 0 rgba(58,31,18,0.35)` }}>
            The Showtimes
          </h2>
          <div className="relative mt-8 border-2 border-dashed p-5 md:p-7" style={{ borderColor: C.ink }}>
            <p className="absolute -top-3 left-4 px-2 text-[11px] uppercase tracking-[0.25em]" style={{ ...print, background: C.mustard }}>
              A note from the producers
            </p>
            <p className="text-[clamp(17px,4.6vw,21px)] leading-snug" style={italic}>
              {inv.message}
            </p>
            <Bloom i={0} className="absolute -bottom-6 -right-5 w-14" />
          </div>
        </div>

        <ol className="mx-auto mt-12 max-w-[880px]">
          {inv.events.map((e, i) => {
            const [hm, ampm] = (e.time || "").split(/\s+(?=[AaPp][Mm])/);
            const isOpen = open === e.id;
            return (
              <li key={e.id}>
                {i > 0 && (
                  <div data-py="sep" className="flex justify-center gap-3 py-5" aria-hidden>
                    <Bloom i={i} className="w-6" />
                    <Bloom i={i + 1} petals={8} className="w-9" />
                    <Bloom i={i + 2} className="w-6" />
                  </div>
                )}
                <div data-py="show" style={{ background: C.cream, boxShadow: `6px 6px 0 ${C.ink}` }} className="border-2" >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : e.id)}
                    aria-expanded={isOpen}
                    className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 p-4 text-left md:gap-7 md:p-6"
                  >
                    <span className="flex min-w-[78px] flex-col items-center border-2 px-2 py-2 md:min-w-[110px]" style={{ borderColor: C.red, color: C.red }}>
                      <span className="text-[clamp(22px,6.4vw,38px)] leading-none" style={print}>
                        {hm || "—"}
                      </span>
                      <span className="mt-1 text-[10px] uppercase tracking-[0.2em]" style={print}>
                        {ampm || "show"}
                      </span>
                    </span>
                    <span>
                      <span className="block text-[clamp(34px,10vw,64px)] leading-[0.95]" style={{ ...title, color: C.red }}>
                        {e.name}
                      </span>
                      <span className="mt-1 block text-[11px] uppercase tracking-[0.16em]" style={print}>
                        {shortDate(e.date)} · {e.venue}
                      </span>
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border-2 text-xl transition" style={{ borderColor: C.ink, transform: isOpen ? "rotate(45deg)" : "none" }} aria-hidden>
                      +
                    </span>
                  </button>
                  <div className="grid transition-[grid-template-rows] duration-500 ease-out" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
                    <div className="overflow-hidden">
                      <div className="border-t-2 border-dashed px-4 pb-5 pt-4 md:px-6" style={{ borderColor: C.ink }}>
                        {e.dress && (
                          <p className="text-[12px] uppercase tracking-[0.16em]" style={print}>
                            Costume department: <span style={{ color: C.red }}>{e.dress}</span>
                          </p>
                        )}
                        {e.note && (
                          <p className="mt-2 text-[17px] leading-snug" style={italic}>
                            {e.note}
                          </p>
                        )}
                        <a href={directionsUrl(e, inv.city)} target="_blank" rel="noreferrer" className="mt-3 inline-block px-3 py-1.5 text-[11px] uppercase tracking-[0.2em]" style={{ ...print, background: C.red, color: C.cream }}>
                          Get directions ↗
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mx-auto mt-6 max-w-[880px] text-center text-[12px] uppercase tracking-[0.2em] opacity-80" style={print}>
          Tap a show for the costume department & directions
        </p>
      </section>

      {/* ───────────── Fold 3 · Book Your Seats ───────────── */}
      <section className="relative flex min-h-[100dvh] flex-col items-center overflow-hidden px-4 pb-14 pt-[8dvh]" style={{ background: `linear-gradient(${C.mustard}, ${C.deep})` }}>
        <Bloom i={1} className="absolute -left-10 top-10 w-40 opacity-90" />
        <Bloom i={2} petals={8} className="absolute -right-12 bottom-24 w-48 opacity-90" />
        <h2 className="relative text-center text-[clamp(52px,15vw,120px)] leading-[0.85]" style={{ ...title, color: C.red, textShadow: `0.04em 0.04em 0 rgba(58,31,18,0.35)` }}>
          Book Your Seats
        </h2>

        <div className="relative mt-8 w-full max-w-[720px]" style={{ perspective: 900 }}>
          <div
            ref={ticket}
            data-py="ticket"
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className="relative flex flex-col md:flex-row"
            style={{ transformStyle: "preserve-3d", filter: "drop-shadow(0 22px 26px rgba(58,31,18,0.35))" }}
          >
            {/* main ticket */}
            <div
              className="relative flex-1 px-6 pb-7 pt-6 md:px-9"
              style={{
                background: C.ticket,
                WebkitMask: "radial-gradient(circle 14px at 0 50%, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 14px at 100% 50%, transparent 98%, #000) right / 51% 100% no-repeat",
                mask: "radial-gradient(circle 14px at 0 50%, transparent 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 14px at 100% 50%, transparent 98%, #000) right / 51% 100% no-repeat",
              }}
            >
              <div className="pointer-events-none absolute inset-3 border-2" style={{ borderColor: C.red }} />
              <div className="relative">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em]" style={{ ...print, color: C.red }}>
                  <span>Admit · Royal Circle</span>
                  <span>No. {String(serial).padStart(4, "0")}</span>
                </div>
                <p className="mt-2 text-[clamp(28px,8vw,40px)] leading-none" style={{ ...title, color: C.red }}>
                  {inv.a} & {inv.b}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em]" style={print}>
                  Premiere · {longDate(inv.date)}
                  {inv.rsvp.deadline ? ` · book by ${shortDate(inv.rsvp.deadline)}` : ""}
                </p>

                {!rsvp.done ? (
                  <form
                    className="mt-6 space-y-5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      rsvp.submit();
                    }}
                  >
                    <label className="block">
                      <span className="text-[10px] uppercase tracking-[0.25em]" style={print}>
                        Name on the ticket
                      </span>
                      <input
                        value={rsvp.name}
                        onChange={(e) => rsvp.setName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                        className="mt-1 w-full border-b-2 border-dashed bg-transparent pb-1 text-[22px] outline-none placeholder:opacity-40"
                        style={{ ...title, borderColor: C.ink, color: C.ink }}
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {([true, false] as const).map((v) => (
                        <button
                          key={String(v)}
                          type="button"
                          aria-pressed={rsvp.attending === v}
                          onClick={() => rsvp.setAttending(v)}
                          className="border-2 px-3 py-2 text-[15px] transition active:scale-95"
                          style={{ ...title, borderColor: C.red, background: rsvp.attending === v ? C.red : "transparent", color: rsvp.attending === v ? C.cream : C.red }}
                        >
                          {v ? "Wouldn't miss it" : "Sadly, no"}
                        </button>
                      ))}
                    </div>
                    {rsvp.attending !== false && (
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-[0.25em]" style={print}>
                          Number of seats
                        </span>
                        <div className="flex items-center gap-2">
                          <button type="button" aria-label="Fewer seats" onClick={() => rsvp.bump(-1)} className="h-9 w-9 rounded-full border-2 text-lg" style={{ borderColor: C.ink }}>
                            −
                          </button>
                          <span className="w-8 text-center text-[26px]" style={{ ...title, color: C.red }} aria-live="polite">
                            {rsvp.guests}
                          </span>
                          <button type="button" aria-label="More seats" onClick={() => rsvp.bump(1)} className="h-9 w-9 rounded-full border-2 text-lg" style={{ borderColor: C.ink }}>
                            +
                          </button>
                        </div>
                      </div>
                    )}
                    {inv.rsvp.askEvents && rsvp.attending !== false && (
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.25em]" style={print}>
                          Shows
                        </span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {inv.events.map((e) => {
                            const on = rsvp.events.includes(e.id);
                            return (
                              <button
                                key={e.id}
                                type="button"
                                aria-pressed={on}
                                onClick={() => rsvp.toggleEvent(e.id)}
                                className="rounded-full border-2 px-3 py-1 text-[12px]"
                                style={{ ...print, borderColor: C.ink, background: on ? C.ink : "transparent", color: on ? C.ticket : C.ink }}
                              >
                                {e.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {rsvp.error && (
                      <p role="alert" className="text-[14px]" style={{ ...italic, color: C.red }}>
                        {rsvp.error}
                      </p>
                    )}
                    <button type="submit" disabled={rsvp.busy} className="w-full py-3 text-[20px] transition hover:brightness-110 active:scale-[0.98]" style={{ ...title, background: C.red, color: C.cream }}>
                      {rsvp.busy ? "Printing your ticket…" : "Book now"}
                    </button>
                  </form>
                ) : (
                  <div className="relative mt-6 min-h-[180px]">
                    <p className="text-[clamp(26px,7vw,34px)] leading-tight" style={{ ...title, color: C.red }}>
                      {rsvp.done.attending ? `Enjoy the show, ${rsvp.done.name}!` : `We'll miss you, ${rsvp.done.name}.`}
                    </p>
                    <p className="mt-2 text-[17px]" style={italic}>
                      {rsvp.done.attending
                        ? `${rsvp.done.guests} ${rsvp.done.guests === 1 ? "seat" : "seats"} booked${rsvp.done.events.length ? ` for ${inv.events.filter((e) => rsvp.done!.events.includes(e.id)).map((e) => e.name).join(", ")}` : ""}.`
                        : "Thank you for letting us know — we'll save you a samosa."}
                    </p>
                    <svg data-py="booked" viewBox="0 0 220 110" className="absolute -bottom-2 right-0 w-44 -rotate-12" aria-hidden>
                      <rect x="6" y="6" width="208" height="98" rx="10" fill="none" stroke={C.red} strokeWidth="5" />
                      <rect x="14" y="14" width="192" height="82" rx="6" fill="none" stroke={C.red} strokeWidth="1.5" />
                      <text x="110" y="56" textAnchor="middle" fontSize="34" fill={C.red} style={title}>
                        {rsvp.done.attending ? "BOOKED" : "NOTED"}
                      </text>
                      <text x="110" y="82" textAnchor="middle" fontSize="12" letterSpacing="3" fill={C.red} style={print}>
                        {rsvp.done.attending ? `ADMIT ${rsvp.done.guests}` : "WITH LOVE"}
                      </text>
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* stub, separated by a perforation */}
            <div
              data-py="stub"
              className="relative flex items-center justify-between border-t-[3px] border-dotted px-6 py-4 md:w-[150px] md:flex-col md:justify-center md:border-l-[3px] md:border-t-0 md:py-6"
              style={{ background: C.ticket, borderColor: C.ink }}
            >
              <p className="text-[10px] uppercase tracking-[0.25em] md:-rotate-90 md:whitespace-nowrap" style={{ ...print, color: C.red }}>
                Admit
              </p>
              <p className="text-[54px] leading-none md:my-3" style={{ ...title, color: C.red }} aria-hidden>
                {rsvp.attending === false ? 0 : rsvp.guests}
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] md:text-center" style={print}>
                Row K · {dots(inv.date)}
              </p>
            </div>
          </div>
        </div>
        <p className="relative mt-5 max-w-[46ch] text-center text-[11px] leading-snug" style={print}>
          {inv.published ? "Your reply is sent securely to the couple." : DEMO_RSVP_NOTE}
        </p>

        <div className="relative mt-8 flex flex-wrap justify-center gap-2">
          {[
            { label: "Add to calendar", onClick: act.calendar },
            { label: "Share invitation", onClick: act.share },
          ].map((b) => (
            <button key={b.label} onClick={b.onClick} className="border-2 px-4 py-2 text-[13px]" style={{ ...title, borderColor: C.ink, background: C.cream }}>
              {b.label}
            </button>
          ))}
          <a href={act.whatsapp} target="_blank" rel="noreferrer" className="border-2 px-4 py-2 text-[13px]" style={{ ...title, borderColor: C.ink, background: C.cream }}>
            WhatsApp
          </a>
          <a href={directionsUrl({ venue: inv.venue, mapsUrl: inv.mapsUrl }, inv.city)} target="_blank" rel="noreferrer" className="border-2 px-4 py-2 text-[13px]" style={{ ...title, borderColor: C.ink, background: C.cream }}>
            Directions ↗
          </a>
        </div>
        {act.flash && (
          <p role="status" className="relative mt-3 text-[13px]" style={print}>
            {act.flash}
          </p>
        )}

        <p className="relative mt-[10dvh] max-w-[16ch] text-center text-[clamp(36px,10vw,72px)] leading-[1]" style={{ ...title, color: C.red }}>
          Two hearts. One blockbuster. And you're invited.
        </p>
        <p className={cx("relative mt-5 text-[11px] uppercase tracking-[0.3em]")} style={print}>
          — The End —
        </p>
        {inv.samplePortrait && (
          <p className="relative mt-6 text-[10px] uppercase tracking-[0.2em] opacity-60" style={print}>
            Portrait: fictional sample couple
          </p>
        )}
      </section>
    </div>
  );
}
