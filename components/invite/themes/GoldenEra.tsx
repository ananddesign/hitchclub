"use client";

// Golden Era — the cobalt magazine cover, alive. Layers (back to front):
// cobalt field + light · giant cream names · black-and-white couple · lotus · UI.

import { useRef } from "react";
import { dayName, directionsUrl, longDate, shortDate } from "@/lib/invite/data";
import type { InviteData } from "@/lib/invite/types";
import { cx } from "@/lib/util";
import { DEMO_RSVP_NOTE, gsap, GrainOverlay, Lightbox, MusicToggle, ScrollCue, useInviteActions, useLightbox, useMotion, useRsvp } from "../engine";

const C = { blue: "#1254D8", deep: "#0A3BA8", cream: "#F4EEDC", pink: "#F08DB3", ink: "#0B0B0B" };
const display = { fontFamily: "'Big Shoulders Display'", fontWeight: 900 } as const;
const serif = { fontFamily: "'Instrument Serif'" } as const;
const label = { fontFamily: "'Space Grotesk'", fontWeight: 700 } as const;

/**
 * Text stretched to exactly fill its box — the poster's ultra-tall condensed lettering.
 * Big Shoulders' capitals measure 0.80 of the font size, so 370 puts the cap tops at the
 * top of the 300-unit box instead of slicing them off.
 */
function Stretch({ text, className, fill = C.cream }: { text: string; className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 1000 300" preserveAspectRatio="none" overflow="visible" className={cx("block", className)} aria-hidden>
      <text x="0" y="298" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="370" fill={fill} style={display}>
        {text}
      </text>
    </svg>
  );
}

function Lotus({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/invite/lotus.webp" alt="" className={className} draggable={false} />;
}

export function GoldenEra({ inv }: { inv: InviteData }) {
  const root = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv);
  const act = useInviteActions(inv);
  const A = inv.a.toUpperCase();
  const B = inv.b.toUpperCase();
  const gallery = inv.story.gallery;
  const box = useLightbox(gallery);

  // Our story — film stills that open like a camera aperture as you scroll
  useMotion(root, () => {
    gsap.from("[data-ge='s-head'] > *", { yPercent: 105, duration: 1.2, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: "[data-ge='s-head']", start: "top 85%" } });
    gsap.utils.toArray<HTMLElement>("[data-ge='moment']").forEach((el) => {
      const still = el.querySelector("[data-ge='still']");
      const img = el.querySelector("[data-ge='still-img']");
      const year = el.querySelector("[data-ge='year']");
      const sc = { trigger: el, start: "top 90%", end: "bottom 30%", scrub: 0.6 };
      if (still) gsap.fromTo(still, { clipPath: "inset(14% 14% 14% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { ...sc, end: "center 55%" } });
      if (img) gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: sc });
      if (year) gsap.fromTo(year, { xPercent: -12, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "none", scrollTrigger: { ...sc, end: "center 60%" } });
      gsap.from(el.querySelectorAll("[data-ge='m-meta']"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 70%" } });
    });
    gsap.from("[data-ge='frame']", { x: 60, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: "[data-ge='sheet']", start: "top 85%" } });
  }, [inv.story.moments.length, gallery.length]);

  useMotion(root, () => {
    // Fold 1 — cinematic entrance
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from("[data-ge='kicker']", { yPercent: 110, duration: 1.2 })
      .from("[data-ge='line'] > *", { yPercent: 102, duration: 1.5, stagger: 0.14 }, "<0.15")
      .from("[data-ge='portrait']", { opacity: 0, scale: 1.1, yPercent: 5, filter: "blur(16px) brightness(1.6)", duration: 2.4, ease: "power2.out" }, "<0.45")
      .from("[data-ge='lotus']", { opacity: 0, xPercent: -40, rotate: -18, duration: 1.8 }, "<0.7")
      .from("[data-ge='side'], [data-cue], [data-ge='music']", { opacity: 0, duration: 1.2 }, "<0.5");
    gsap.to("[data-ge='lotus-float']", { y: -16, rotate: 5, duration: 3.8, ease: "sine.inOut", yoyo: true, repeat: -1 });

    // Fold 1 → 2 — slow camera push-in, each layer at its own speed
    const st = { trigger: "[data-ge='hero']", start: "top top", end: "bottom top", scrub: 0.6 };
    gsap.to("[data-ge='stage']", { scale: 1.12, ease: "none", scrollTrigger: st });
    gsap.to("[data-ge='title']", { yPercent: -22, ease: "none", scrollTrigger: st });
    gsap.to("[data-ge='portrait']", { yPercent: 6, ease: "none", scrollTrigger: st });
    gsap.to("[data-ge='lotus']", { yPercent: -70, xPercent: -8, ease: "none", scrollTrigger: st });
    gsap.to("[data-ge='fade']", { opacity: 0, ease: "none", scrollTrigger: { ...st, end: "55% top" } });

    // Fold 2 — editorial reveals
    gsap.from("[data-ge='f2-head'] > *", { yPercent: 105, duration: 1.2, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: "[data-ge='f2-head']", start: "top 85%" } });
    gsap.from("[data-ge='f2-msg']", { opacity: 0, y: 24, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: "[data-ge='f2-msg']", start: "top 88%" } });
    gsap.utils.toArray<HTMLElement>("[data-ge='event']").forEach((el) => {
      const t = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 86%" } });
      t.from(el.querySelector("[data-ge='rule']"), { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power3.inOut" })
        .from(el.querySelector("[data-ge='ev-name'] > *"), { yPercent: 104, duration: 1.2, ease: "expo.out" }, "<0.15")
        .from(el.querySelectorAll("[data-ge='ev-meta']"), { opacity: 0, y: 12, duration: 0.7, stagger: 0.07, ease: "power2.out" }, "<0.3");
    });
    gsap.fromTo("[data-ge='editorial']", { clipPath: "inset(18% 12% 18% 12%)" }, {
      clipPath: "inset(0% 0% 0% 0%)",
      ease: "none",
      scrollTrigger: { trigger: "[data-ge='editorial']", start: "top 95%", end: "center 55%", scrub: 0.6 },
    });

    // Fold 3 — the printed invitation slides up like a card from an envelope
    gsap.from("[data-ge='card']", { y: 80, rotate: 3, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "[data-ge='card']", start: "top 88%" } });
    gsap.to("[data-ge='cta-lotus']", { rotate: 12, y: -4, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
  });

  // stamp animation on confirmation
  useMotion(root, () => {
    if (!rsvp.done) return;
    const tl = gsap.timeline();
    tl.from("[data-ge='stamp']", { scale: 2.8, rotate: -38, opacity: 0, duration: 0.5, ease: "power4.in" })
      .to("[data-ge='card']", { x: 3, duration: 0.05, yoyo: true, repeat: 5, ease: "none" })
      .from("[data-ge='stamp-ink']", { opacity: 0, duration: 0.6 }, "<");
  }, [rsvp.done]);

  const deadline = inv.rsvp.deadline ? shortDate(inv.rsvp.deadline) : "";

  return (
    <div ref={root} className="invite-root" style={{ background: C.blue, color: C.cream }}>
      <GrainOverlay opacity={0.22} light />
      <div data-ge="music" className="fixed right-4 top-4 z-50">
        <MusicToggle
          src={inv.music}
          className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] backdrop-blur-sm"
          label={(on) => (on ? "Music on" : "Music")}
        />
      </div>

      {/* ───────────── Fold 1 · The Living Poster ───────────── */}
      <section data-ge="hero" className="relative h-[100dvh] min-h-[600px] overflow-hidden" style={{ color: C.cream, borderColor: C.cream }}>
        <div data-ge="stage" className="absolute inset-0 origin-[50%_70%] will-change-transform">
          {/* layer 1: field + light */}
          <div className="absolute inset-0" style={{ background: `radial-gradient(120% 80% at 50% 35%, #2a6cf0 0%, ${C.blue} 45%, ${C.deep} 100%)` }} />

          {/* layer 2: kicker + giant names */}
          <div data-ge="title" className="absolute inset-x-0 top-[5dvh] flex flex-col items-center will-change-transform">
            <div className="overflow-hidden">
              <p data-ge="kicker" className="pb-[0.1em] text-[clamp(17px,4.6vw,30px)] leading-tight" style={serif}>
                {inv.tagline}
              </p>
            </div>
            {/* mobile: two stacked lines; desktop: one line, like the poster */}
            <div className="mt-[1.5dvh] w-[90vw] md:hidden">
              <div data-ge="line" className="overflow-hidden">
                <Stretch text={A} className="h-[22dvh] w-full" />
              </div>
              <div data-ge="line" className="-mt-[0.5dvh] overflow-hidden">
                <Stretch text={B} className="h-[22dvh] w-full" />
              </div>
            </div>
            <div data-ge="line" className="mt-[1dvh] hidden w-[min(76vw,1100px)] overflow-hidden md:block">
              <Stretch text={`${A} & ${B}`} className="h-[42dvh] w-full" />
            </div>
          </div>

          {/* side label, like "INDIAN ACTRESS" */}
          <p
            data-ge="side"
            className="absolute right-[3vw] top-[16dvh] origin-top-right translate-x-full rotate-90 whitespace-nowrap text-[clamp(9px,2.4vw,13px)] uppercase tracking-[0.2em] md:right-[10vw]"
            style={label}
          >
            {longDate(inv.date)} · {inv.city || inv.venue}
          </p>

          {/* layer 3: the couple, in front of the names */}
          {inv.portrait && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              data-ge="portrait"
              src={inv.portrait}
              alt={`${inv.a} and ${inv.b}`}
              className="absolute bottom-0 left-1/2 w-[min(150vw,66dvh)] max-w-none -translate-x-[46%] will-change-transform md:w-[min(46vw,min(780px,92dvh))] md:-translate-x-[40%]"
              style={{ filter: "grayscale(1) contrast(1.12)" }}
              draggable={false}
            />
          )}

          {/* layer 4: foreground lotus */}
          <div data-ge="lotus" className="absolute bottom-[3dvh] left-[-12vw] w-[42vw] will-change-transform md:bottom-[12dvh] md:left-[10vw] md:w-[min(20vw,300px)]">
            <div data-ge="lotus-float">
              <Lotus className="w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.25)]" />
            </div>
          </div>
        </div>

        {/* layer 5: UI */}
        <div data-ge="fade" className="absolute inset-x-0 bottom-5 flex justify-center">
          <ScrollCue color={C.cream} label="The story" />
        </div>
      </section>

      {/* ───────────── Our Story · film stills + contact sheet ───────────── */}
      {(inv.story.moments.length > 0 || gallery.length > 0) && (
        <section className="relative px-5 pb-[6dvh] pt-[12dvh] md:px-[8vw]">
          <div className="mx-auto max-w-[1180px]">
            <div data-ge="s-head" className="overflow-hidden">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ ...label, color: C.pink }}>
                Chapter II
              </p>
            </div>
            <div data-ge="s-head" className="mt-3 overflow-hidden">
              <h2 className="py-[0.08em] text-[clamp(48px,13vw,120px)] italic leading-[0.95]" style={serif}>
                {inv.story.title}
              </h2>
            </div>

            <ol className="mt-[8dvh] space-y-[12dvh]">
              {inv.story.moments.map((m, i) => (
                <li key={m.id} data-ge="moment" className="grid items-center gap-6 md:grid-cols-2 md:gap-14">
                  <div className={cx("relative", i % 2 === 1 && "md:order-2")}>
                    <span
                      data-ge="year"
                      aria-hidden
                      className={cx("pointer-events-none absolute -top-[0.42em] z-0 select-none text-[clamp(110px,38vw,280px)] leading-none", i % 2 ? "right-0" : "left-0")}
                      style={{ ...display, color: "transparent", WebkitTextStroke: `1.5px ${C.cream}55` }}
                    >
                      {m.when}
                    </span>
                    {m.photo && (
                      <div data-ge="still" className={cx("relative z-10 aspect-[4/5] w-[84%] overflow-hidden", i % 2 === 1 && "ml-auto")} style={{ background: C.deep }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img data-ge="still-img" src={m.photo} alt={m.title} loading="lazy" className="absolute inset-x-0 top-0 h-[112%] w-full object-cover" style={{ filter: "grayscale(1) contrast(1.15)" }} />
                      </div>
                    )}
                    <p className={cx("relative z-10 mt-2 text-[10px] uppercase tracking-[0.25em] opacity-70", i % 2 === 1 && "text-right")} style={label}>
                      Still {String(i + 1).padStart(2, "0")} · {m.when}
                    </p>
                  </div>
                  <div className={cx(i % 2 === 1 && "md:order-1 md:text-right")}>
                    <p data-ge="m-meta" className="text-[11px] uppercase tracking-[0.3em]" style={{ ...label, color: C.pink }}>
                      {m.when}
                    </p>
                    <h3 data-ge="m-meta" className="mt-2 text-[clamp(32px,8.6vw,56px)] italic leading-[0.98]" style={serif}>
                      {m.title}
                    </h3>
                    <p data-ge="m-meta" className={cx("mt-3 max-w-md text-[clamp(17px,4.4vw,21px)] leading-snug opacity-90", i % 2 === 1 && "md:ml-auto")} style={serif}>
                      {m.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {gallery.length > 0 && (
              <div data-ge="sheet" className="mt-[14dvh]">
                <div className="flex items-baseline justify-between gap-4 border-b pb-3" style={{ borderColor: `${C.cream}44` }}>
                  <h3 className="text-[clamp(40px,11vw,84px)] uppercase leading-none" style={display}>
                    Contact sheet
                  </h3>
                  <span className="text-[10px] uppercase tracking-[0.25em] opacity-70" style={label}>
                    Tap a frame
                  </span>
                </div>
                <div className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 md:mx-0 md:scroll-px-0 md:px-0" style={{ scrollbarWidth: "none" }}>
                  {gallery.map((g, i) => (
                    <button key={g + i} data-ge="frame" onClick={() => box.open(i)} className="group w-[60vw] max-w-[260px] shrink-0 snap-start text-left" aria-label={`Open photo ${i + 1}`}>
                      <div className="aspect-[4/5] overflow-hidden border p-1.5" style={{ borderColor: `${C.cream}55` }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={g} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" style={{ filter: "grayscale(1) contrast(1.12)" }} />
                      </div>
                      <span className="mt-1.5 flex justify-between text-[10px] uppercase tracking-[0.2em] opacity-70" style={label}>
                        <span>{String(i + 1).padStart(2, "0")}A</span>
                        <span style={{ color: C.pink }}>▸</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Lightbox box={box} photos={gallery} bg="rgba(8,30,90,0.96)" fg={C.cream} filter="grayscale(1) contrast(1.12)" />
        </section>
      )}

      {/* ───────────── Fold 2 · A Timeless Celebration ───────────── */}
      <section className="relative px-5 pb-[14dvh] pt-[12dvh] md:px-[8vw]">
        <div className="mx-auto grid max-w-[1280px] gap-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] md:gap-20">
          <div className="md:sticky md:top-[10dvh] md:self-start">
            <div data-ge="f2-head" className="overflow-hidden">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ ...label, color: C.pink }}>
                Chapter III
              </p>
            </div>
            <div data-ge="f2-head" className="mt-3 overflow-hidden">
              <h2 className="py-[0.08em] text-[clamp(44px,12vw,92px)] italic leading-[0.95]" style={serif}>
                A Timeless Celebration
              </h2>
            </div>
            <p data-ge="f2-msg" className="mt-6 max-w-md text-[clamp(17px,4.4vw,21px)] leading-snug opacity-90" style={serif}>
              {inv.message}
            </p>
            {inv.portrait && (
              <figure className="mt-10 hidden md:block">
                <div data-ge="editorial" className="relative aspect-[4/5] w-[78%] overflow-hidden" style={{ background: C.deep }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={inv.portrait} alt="" className="absolute bottom-0 left-1/2 w-[150%] max-w-none -translate-x-1/2" style={{ filter: "grayscale(1) contrast(1.2)" }} />
                </div>
                <figcaption className="mt-3 text-[10px] uppercase tracking-[0.25em] opacity-70" style={label}>
                  {inv.a} & {inv.b} · {inv.city}
                </figcaption>
              </figure>
            )}
          </div>

          <ol className="space-y-[6dvh]">
            {inv.events.map((e, i) => (
              <li key={e.id} data-ge="event">
                <div className="flex items-center gap-3">
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" aria-hidden>
                    <path d="M10 2 C13 7 13 12 10 18 C7 12 7 7 10 2Z M10 18 C5 15 2 11 2 7 C6 8 9 12 10 18Z M10 18 C15 15 18 11 18 7 C14 8 11 12 10 18Z" fill={C.pink} />
                  </svg>
                  <span data-ge="rule" className="h-px flex-1" style={{ background: `${C.cream}66` }} />
                  <span className="text-[11px] tracking-[0.2em]" style={label}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div data-ge="ev-name" className="mt-2 overflow-hidden">
                  <h3 className="origin-bottom-left pt-[0.22em] text-[clamp(72px,24vw,170px)] uppercase leading-none" style={{ ...display, transform: "scaleY(1.18)" }}>
                    {e.name}
                  </h3>
                </div>
                <div className="mt-4 grid gap-x-6 gap-y-1.5 text-[12px] uppercase tracking-[0.16em] sm:grid-cols-2" style={label}>
                  <p data-ge="ev-meta">
                    {dayName(e.date)}, {longDate(e.date)}
                  </p>
                  <p data-ge="ev-meta">{e.time}</p>
                  <p data-ge="ev-meta" className="sm:col-span-2 opacity-90">
                    {e.venue}
                  </p>
                  {e.dress && (
                    <p data-ge="ev-meta" className="sm:col-span-2" style={{ color: C.pink }}>
                      Dress code · {e.dress}
                    </p>
                  )}
                </div>
                {e.note && (
                  <p data-ge="ev-meta" className="mt-3 max-w-md text-[17px] italic leading-snug opacity-80" style={serif}>
                    {e.note}
                  </p>
                )}
                <a data-ge="ev-meta" href={directionsUrl(e, inv.city)} target="_blank" rel="noreferrer" className="mt-3 inline-block border-b pb-0.5 text-[11px] uppercase tracking-[0.2em]" style={{ ...label, borderColor: C.pink }}>
                  Get directions ↗
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Fold 3 · Reserve Your Presence ───────────── */}
      <section className="relative flex min-h-[100dvh] flex-col items-center px-5 pb-16 pt-[8dvh]" style={{ background: `linear-gradient(${C.blue}, ${C.deep})` }}>
        <div data-ge="card" className="relative w-full max-w-[540px] -rotate-1 p-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]" style={{ background: C.cream, color: C.blue }}>
          <div className="border-2 p-1" style={{ borderColor: C.blue }}>
            <div className="border px-5 pb-8 pt-7 sm:px-9" style={{ borderColor: C.blue }}>
              <p className="text-center text-[11px] uppercase tracking-[0.3em]" style={label}>
                Chapter IV
              </p>
              <h2 className="mt-2 text-center text-[clamp(38px,10vw,56px)] italic leading-none" style={serif}>
                Reserve Your Presence
              </h2>
              <p className="mt-3 text-center text-[15px]" style={serif}>
                {inv.a} & {inv.b} request the pleasure of your company{deadline ? ` · kindly reply by ${deadline}` : ""}
              </p>

              {!rsvp.done ? (
                <form
                  className="mt-7 space-y-6"
                  onSubmit={(e) => {
                    e.preventDefault();
                    rsvp.submit();
                  }}
                >
                  <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.25em]" style={label}>
                      Guest name
                    </span>
                    <input
                      value={rsvp.name}
                      onChange={(e) => rsvp.setName(e.target.value)}
                      className="mt-1 w-full border-b-2 bg-transparent pb-1 text-[22px] outline-none placeholder:opacity-40"
                      style={{ ...serif, borderColor: C.blue }}
                      placeholder="Your name"
                      autoComplete="name"
                    />
                  </label>
                  <fieldset className="grid grid-cols-2 gap-3">
                    <legend className="sr-only">Attendance</legend>
                    {([true, false] as const).map((v) => (
                      <button
                        key={String(v)}
                        type="button"
                        onClick={() => rsvp.setAttending(v)}
                        aria-pressed={rsvp.attending === v}
                        className="flex items-center gap-2 border px-3 py-2.5 text-left text-[17px] transition"
                        style={{ ...serif, borderColor: C.blue, background: rsvp.attending === v ? C.blue : "transparent", color: rsvp.attending === v ? C.cream : C.blue }}
                      >
                        <span className="inline-block h-3 w-3 shrink-0 rounded-full border" style={{ borderColor: "currentColor", background: rsvp.attending === v ? C.pink : "transparent" }} />
                        {v ? "Joyfully accepts" : "Regretfully declines"}
                      </button>
                    ))}
                  </fieldset>
                  {rsvp.attending !== false && (
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[10px] uppercase tracking-[0.25em]" style={label}>
                        Number of guests
                      </span>
                      <div className="flex items-center gap-1" style={serif}>
                        <button type="button" aria-label="Fewer guests" onClick={() => rsvp.bump(-1)} className="h-9 w-9 border text-xl" style={{ borderColor: C.blue }}>
                          −
                        </button>
                        <span className="w-10 text-center text-2xl" aria-live="polite">
                          {rsvp.guests}
                        </span>
                        <button type="button" aria-label="More guests" onClick={() => rsvp.bump(1)} className="h-9 w-9 border text-xl" style={{ borderColor: C.blue }}>
                          +
                        </button>
                      </div>
                    </div>
                  )}
                  {inv.rsvp.askEvents && rsvp.attending !== false && (
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.25em]" style={label}>
                        Joining us for
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {inv.events.map((e) => {
                          const on = rsvp.events.includes(e.id);
                          return (
                            <button
                              key={e.id}
                              type="button"
                              onClick={() => rsvp.toggleEvent(e.id)}
                              aria-pressed={on}
                              className="border px-2.5 py-1 text-[11px] uppercase tracking-[0.14em]"
                              style={{ ...label, borderColor: C.blue, background: on ? C.blue : "transparent", color: on ? C.cream : C.blue }}
                            >
                              {e.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {rsvp.error && (
                    <p className="text-[14px]" style={{ ...serif, color: "#B3261E" }} role="alert">
                      {rsvp.error}
                    </p>
                  )}
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <span data-ge="cta-lotus" className="inline-block w-10">
                      <Lotus className="w-full" />
                    </span>
                    <button type="submit" disabled={rsvp.busy} className="px-8 py-3 text-[12px] uppercase tracking-[0.3em] transition hover:brightness-110" style={{ ...label, background: C.blue, color: C.cream }}>
                      {rsvp.busy ? "Reserving…" : "Reserve"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="relative mt-8 grid min-h-[220px] place-items-center text-center">
                  <p className="text-[22px] leading-snug" style={serif}>
                    {rsvp.done.attending ? (
                      <>
                        Thank you, {rsvp.done.name}.
                        <br />
                        {rsvp.done.guests} {rsvp.done.guests === 1 ? "seat" : "seats"} held in the front row.
                      </>
                    ) : (
                      <>We'll miss you, {rsvp.done.name}. Thank you for letting us know.</>
                    )}
                  </p>
                  {/* vintage rubber stamp */}
                  <svg data-ge="stamp" viewBox="0 0 200 200" className="pointer-events-none absolute -right-6 -top-24 w-32 -rotate-12 sm:-right-12 sm:w-36" aria-hidden>
                    <defs>
                      <path id="ge-stamp-c" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
                      <filter id="ge-rough">
                        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
                        <feDisplacementMap in="SourceGraphic" scale="3" />
                      </filter>
                    </defs>
                    <g data-ge="stamp-ink" filter="url(#ge-rough)" fill="none" stroke="#C2185B" opacity="0.88">
                      <circle cx="100" cy="100" r="92" strokeWidth="5" />
                      <circle cx="100" cy="100" r="58" strokeWidth="2" />
                      <text fontSize="15" letterSpacing="3" fill="#C2185B" stroke="none" style={label}>
                        <textPath href="#ge-stamp-c">{rsvp.done.attending ? "PRESENCE RESERVED · GOLDEN ERA · " : "WITH LOVE · GOLDEN ERA · "}</textPath>
                      </text>
                      <text x="100" y="96" textAnchor="middle" fontSize="20" fill="#C2185B" stroke="none" style={display}>
                        {rsvp.done.attending ? `ADMIT ${rsvp.done.guests}` : "NOTED"}
                      </text>
                      <text x="100" y="120" textAnchor="middle" fontSize="12" fill="#C2185B" stroke="none" style={label}>
                        {shortDate(inv.date).toUpperCase()}
                      </text>
                    </g>
                  </svg>
                </div>
              )}
              <p className="mt-6 text-center text-[11px] leading-snug opacity-70" style={label}>
                {inv.published ? "Your reply is sent securely to the couple." : DEMO_RSVP_NOTE}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[11px] uppercase tracking-[0.22em]" style={label}>
          <button onClick={act.calendar} className="border-b pb-0.5 uppercase" style={{ borderColor: C.pink }}>
            Add to calendar
          </button>
          <button onClick={act.share} className="border-b pb-0.5 uppercase" style={{ borderColor: C.pink }}>
            Share invitation
          </button>
          <a href={act.whatsapp} target="_blank" rel="noreferrer" className="border-b pb-0.5" style={{ borderColor: C.pink }}>
            WhatsApp
          </a>
          <a href={directionsUrl({ venue: inv.venue, mapsUrl: inv.mapsUrl }, inv.city)} target="_blank" rel="noreferrer" className="border-b pb-0.5" style={{ borderColor: C.pink }}>
            Directions ↗
          </a>
        </div>
        {act.flash && (
          <p className="mt-3 text-[12px]" role="status" style={label}>
            {act.flash}
          </p>
        )}

        <p className="mt-[10dvh] max-w-[14ch] text-center text-[clamp(40px,11vw,84px)] italic leading-[0.95]" style={serif}>
          Your presence completes our Golden Era.
        </p>
        <p className="mt-6 text-[11px] uppercase tracking-[0.3em] opacity-80" style={label}>
          {inv.a} & {inv.b} · {longDate(inv.date)}
        </p>
        {inv.samplePortrait && (
          <p className="mt-8 text-[10px] uppercase tracking-[0.2em] opacity-50" style={label}>
            Portrait: fictional sample couple
          </p>
        )}
      </section>
    </div>
  );
}
