"use client";

// Stri — regal, cinematic, restrained. Layers (back to front):
// vermilion field · mustard names · floral arch (one element per flower) · couple · drifting petals · UI.

import { useRef } from "react";
import { directionsUrl, longDate, shortDate } from "@/lib/invite/data";
import type { InviteData } from "@/lib/invite/types";
import { DEMO_RSVP_NOTE, gsap, GrainOverlay, Lightbox, MusicToggle, ScrollCue, useInviteActions, useLightbox, useMotion, useRsvp } from "../engine";

const C = { red: "#A8251E", deep: "#7A1712", wine: "#4E0E0B", gold: "#D9A23B", goldLight: "#F0CB7A", cream: "#EBCB9A" };
const slab = { fontFamily: "'Anton'" } as const;
const caps = { fontFamily: "'Old Standard TT'", fontWeight: 700 } as const;
const grace = { fontFamily: "'Cormorant Garamond'", fontStyle: "italic", fontWeight: 500 } as const;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/** Anton's capitals measure 0.86 of the font size; 346 fills the 300-unit box without clipping. */
function Stretch({ text, className }: { text: string; className?: string }) {
  return (
    <svg viewBox="0 0 1000 300" preserveAspectRatio="none" overflow="visible" className={className} aria-hidden>
      <text x="0" y="298" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="346" fill={C.gold} style={slab}>
        {text}
      </text>
    </svg>
  );
}

// The arch: each flower is its own image, so it can bloom in on its own beat.
const FLOWERS = ["rose", "peony", "jasmine"] as const;
const ARCH = Array.from({ length: 27 }, (_, i) => {
  const t = i / 26; // 0 → 1 around the arch, left foot to right foot
  const a = Math.PI * (1 - t);
  const ring = i % 2 ? 0.9 : 1; // two staggered rings for density
  return {
    x: 50 + Math.cos(a) * 44 * ring,
    y: 68 - Math.sin(a) * 60 * ring, // a tall arch that rises to meet the names
    s: [17, 14, 12][i % 3] + (i % 4 === 0 ? 3 : 0),
    kind: FLOWERS[(i * 2) % 3],
    rot: ((i * 47) % 60) - 30,
    order: Math.abs(t - 0.5), // reveal from the crown outwards
  };
});

function Divider() {
  return (
    <div className="flex items-center justify-center gap-3 py-2" aria-hidden>
      <span className="h-px w-16" style={{ background: `linear-gradient(90deg, transparent, ${C.gold})` }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invite/jasmine.webp" alt="" className="w-7" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invite/rose.webp" alt="" className="w-10" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/invite/peony.webp" alt="" className="w-7" loading="lazy" />
      <span className="h-px w-16" style={{ background: `linear-gradient(270deg, transparent, ${C.gold})` }} />
    </div>
  );
}

function Corners() {
  return (
    <>
      {["left-0 top-0", "right-0 top-0", "left-0 bottom-0", "right-0 bottom-0"].map((p) => (
        <span key={p} className={`absolute ${p} h-[9vmin] w-[9vmin] max-h-16 max-w-16 rounded-full`} style={{ background: C.gold, translate: `${p.includes("left") ? "-50%" : "50%"} ${p.includes("top") ? "-50%" : "50%"}` }} aria-hidden />
      ))}
    </>
  );
}

export function Stri({ inv }: { inv: InviteData }) {
  const root = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv);
  const act = useInviteActions(inv);
  const A = inv.a.toUpperCase();
  const B = inv.b.toUpperCase();
  const initials = `${[...inv.a][0] ?? ""}${[...inv.b][0] ?? ""}`.toUpperCase();
  const gallery = inv.story.gallery;
  const box = useLightbox(gallery);

  // Our story — arches open from the bottom, slowly, like a curtain rising
  useMotion(root, () => {
    gsap.from("[data-st='s-head'] > *", { y: 40, opacity: 0, duration: 1.2, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: "[data-st='s-head']", start: "top 85%" } });
    gsap.utils.toArray<HTMLElement>("[data-st='moment']").forEach((el) => {
      const arch = el.querySelector("[data-st='arch']");
      const img = el.querySelector("[data-st='arch-img']");
      const t = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%" } });
      if (arch) t.fromTo(arch, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power3.inOut" });
      if (img) t.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 2, ease: "power2.out" }, "<");
      t.from(el.querySelectorAll("[data-st='cap']"), { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out" }, "<0.5");
    });
    gsap.from("[data-st='moments'] button", { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: "[data-st='moments']", start: "top 88%" } });
  }, [inv.story.moments.length, gallery.length]);

  useMotion(root, () => {
    // Fold 1 — restrained: the names settle, then the arch blooms from its crown
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from("[data-st='kicker']", { opacity: 0, letterSpacing: "0.5em", duration: 1.6 })
      .from("[data-st='name']", { yPercent: 18, opacity: 0, duration: 1.6, stagger: 0.18 }, "<0.2")
      .from("[data-st='flower']", {
        scale: 0,
        opacity: 0,
        rotate: -40,
        duration: 1.1,
        ease: "back.out(1.6)",
        stagger: { each: 0.06, from: "center" },
      }, "<0.6")
      .from("[data-st='couple']", { yPercent: 8, opacity: 0, duration: 1.8 }, "<0.5")
      .from("[data-st='foot'], [data-cue], [data-st='music']", { opacity: 0, duration: 1.2 }, "<0.6");
    // a few flowers breathe; animating all of them costs more than it adds
    gsap.utils.toArray<HTMLElement>("[data-st='flower']").forEach((el, i) => {
      if (i % 3) return;
      gsap.to(el, { scale: 1.05, duration: 4 + (i % 5), ease: "sine.inOut", yoyo: true, repeat: -1 });
    });

    // slow cinematic parallax
    const st = { trigger: "[data-st='hero']", start: "top top", end: "bottom top", scrub: 0.8 };
    gsap.to("[data-st='layer-title']", { yPercent: -12, ease: "none", scrollTrigger: st });
    gsap.to("[data-st='layer-arch']", { yPercent: -6, scale: 1.06, ease: "none", scrollTrigger: st });
    gsap.to("[data-st='layer-couple']", { yPercent: 4, ease: "none", scrollTrigger: st });
    gsap.to("[data-st='layer-petals']", { yPercent: -30, ease: "none", scrollTrigger: st });
    gsap.to("[data-cue]", { opacity: 0, ease: "none", scrollTrigger: { ...st, end: "40% top" } });

    // Fold 2 — elegant upward transitions along a gold thread
    gsap.from("[data-st='f2'] > *", { y: 40, opacity: 0, duration: 1.2, stagger: 0.12, scrollTrigger: { trigger: "[data-st='f2']", start: "top 85%" } });
    gsap.fromTo("[data-st='thread']", { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: "[data-st='timeline']", start: "top 75%", end: "bottom 70%", scrub: 0.6 } });
    gsap.utils.toArray<HTMLElement>("[data-st='entry']").forEach((el) => {
      gsap.from(el.children, { y: 36, opacity: 0, duration: 1.1, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 86%" } });
    });

    // Fold 3
    gsap.from("[data-st='frame']", { y: 60, opacity: 0, duration: 1.4, scrollTrigger: { trigger: "[data-st='frame']", start: "top 88%" } });
  });

  // RSVP sealed: the wax seal presses down
  useMotion(root, () => {
    if (!rsvp.done) return;
    gsap.timeline()
      .from("[data-st='seal']", { scale: 1.7, opacity: 0, rotate: -25, duration: 0.55, ease: "power3.in" })
      .to("[data-st='seal']", { scaleX: 1.06, scaleY: 0.94, duration: 0.09, yoyo: true, repeat: 1 })
      .from("[data-st='sealed-text'] > *", { y: 16, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" }, "-=0.1")
      .fromTo("[data-st='shine']", { xPercent: -120 }, { xPercent: 120, duration: 1.4, ease: "power2.inOut" }, "-=0.6");
  }, [rsvp.done]);

  return (
    <div ref={root} className="invite-root" style={{ background: C.red, color: C.cream }}>
      <GrainOverlay opacity={0.2} />
      <div data-st="music" className="fixed right-4 top-4 z-50">
        <MusicToggle
          src={inv.music}
          className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em]"
          label={(on) => (on ? "Music on" : "Music")}
        />
      </div>

      {/* ───────────── Fold 1 · A Celebration of Eternal Love ───────────── */}
      <section data-st="hero" className="relative h-[100dvh] min-h-[640px] overflow-hidden">
        <div className="absolute inset-0" style={{ background: `radial-gradient(90% 60% at 50% 55%, #C0312A 0%, ${C.red} 50%, ${C.deep} 100%)` }} />
        <Corners />

        <div data-st="layer-title" className="absolute inset-x-0 top-[7dvh] flex flex-col items-center px-4">
          <p data-st="kicker" className="text-center text-[clamp(10px,2.8vw,15px)] uppercase tracking-[0.18em]" style={{ ...caps, color: C.cream }}>
            {inv.tagline}
          </p>
          <div className="mt-[2dvh] w-[86vw] md:hidden">
            <div data-st="name">
              <Stretch text={A} className="block h-[14dvh] w-full" />
            </div>
            <div data-st="name" className="mt-[1dvh]">
              <Stretch text={`& ${B}`} className="block h-[14dvh] w-full" />
            </div>
          </div>
          <div data-st="name" className="mt-[2dvh] hidden w-[min(74vw,1080px)] md:block">
            <Stretch text={`${A} & ${B}`} className="block h-[26dvh] w-full" />
          </div>
        </div>

        {/* the arch, centred on the couple */}
        <div data-st="layer-arch" className="absolute inset-x-0 bottom-0 mx-auto aspect-square w-[min(128vw,74dvh)] max-w-[900px] -translate-y-[3%] md:w-[min(52vw,80dvh)] md:translate-y-[6%]">
          {ARCH.map((f, i) => (
            <div
              key={i}
              data-st="flower"
              className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
              style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.s}%`, zIndex: f.kind === "rose" ? 2 : 1 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/invite/${f.kind}.webp`} alt="" className="block w-full" style={{ rotate: `${f.rot}deg` }} draggable={false} />
            </div>
          ))}
        </div>

        <div data-st="layer-couple" className="absolute inset-x-0 bottom-0 flex justify-center">
          {inv.portrait && (
            // eslint-disable-next-line @next/next/no-img-element
            <img data-st="couple" src={inv.portrait} alt={`${inv.a} and ${inv.b}`} className="block w-[124vw] max-w-none md:w-[min(46vw,min(700px,88dvh))]" draggable={false} />
          )}
        </div>

        {/* drifting petals (foreground) */}
        <div data-st="layer-petals" className="pointer-events-none absolute inset-0" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="absolute block h-3 w-2 rounded-[60%_40%_60%_40%]"
              style={{
                left: `${(i * 37) % 100}%`,
                top: "-6%",
                background: i % 3 ? "#D94A6A" : "#F3D7DE",
                animation: `striPetal ${14 + (i % 4) * 3}s linear ${-i * 2.3}s infinite`,
                opacity: 0.85,
              }}
            />
          ))}
        </div>

        <p data-st="foot" className="absolute inset-x-0 bottom-[2.5dvh] z-10 text-center text-[clamp(10px,2.6vw,14px)] uppercase tracking-[0.16em]" style={{ ...caps, color: C.cream, textShadow: `0 1px 8px ${C.wine}` }}>
          {longDate(inv.date)} · {[inv.venue, inv.city].filter(Boolean).join(", ")}
        </p>
        <div className="absolute bottom-[8dvh] right-4 z-10 md:right-10">
          <ScrollCue color={C.goldLight} label="Enter" />
        </div>
      </section>

      {/* ───────────── Our Story · arched portraits + moments ───────────── */}
      {(inv.story.moments.length > 0 || gallery.length > 0) && (
        <section className="relative px-5 pb-[8dvh] pt-[12dvh]" style={{ background: `linear-gradient(${C.deep}, ${C.red} 22%, ${C.red} 80%, ${C.deep})` }}>
          <div data-st="s-head" className="mx-auto max-w-[760px] text-center">
            <p className="text-[11px] uppercase tracking-[0.35em]" style={{ ...caps, color: C.goldLight }}>
              In {inv.story.moments.length} chapters
            </p>
            <h2 className="mt-3 text-[clamp(56px,16vw,120px)] uppercase leading-[0.9]" style={{ ...slab, color: C.gold }}>
              {inv.story.title}
            </h2>
            <Divider />
          </div>

          <ol className="mx-auto mt-12 max-w-[980px] space-y-16 md:space-y-24">
            {inv.story.moments.map((m, i) => (
              <li key={m.id} data-st="moment" className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
                <div className={i % 2 === 1 ? "md:order-2" : undefined}>
                  <div className="relative mx-auto w-[72%] max-w-[340px]">
                    {/* gold frame, offset like a mount */}
                    <span className="absolute -inset-2.5 rounded-t-[999px] border" style={{ borderColor: C.gold }} aria-hidden />
                    <div data-st="arch" className="relative aspect-[3/4] overflow-hidden rounded-t-[999px]" style={{ background: C.wine }}>
                      {m.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img data-st="arch-img" src={m.photo} alt={m.title} loading="lazy" className="h-full w-full object-cover" style={{ filter: "saturate(0.9) sepia(0.15)" }} />
                      ) : (
                        <div className="grid h-full place-items-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/invite/rose.webp" alt="" className="w-1/2" />
                        </div>
                      )}
                    </div>
                    <span className="absolute -bottom-4 left-1/2 grid h-9 w-9 -translate-x-1/2 rotate-45 place-items-center" style={{ background: C.gold }} aria-hidden>
                      <span className="-rotate-45 text-[11px]" style={{ ...caps, color: C.wine }}>
                        {ROMAN[i] ?? i + 1}
                      </span>
                    </span>
                  </div>
                </div>
                <div className={`text-center ${i % 2 === 1 ? "md:order-1 md:text-right" : "md:text-left"}`}>
                  <p data-st="cap" className="text-[12px] uppercase tracking-[0.3em]" style={{ ...caps, color: C.goldLight }}>
                    {m.when}
                  </p>
                  <h3 data-st="cap" className="mt-2 text-[clamp(32px,8.4vw,52px)] leading-[1.02]" style={{ ...grace, color: C.goldLight }}>
                    {m.title}
                  </h3>
                  <p data-st="cap" className={`mx-auto mt-3 max-w-[30ch] text-[clamp(18px,4.8vw,22px)] leading-snug ${i % 2 === 1 ? "md:mr-0" : "md:ml-0"}`} style={grace}>
                    {m.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {gallery.length > 0 && (
            <div className="mx-auto mt-20 max-w-[1100px]">
              <Divider />
              <p className="mt-4 text-center text-[11px] uppercase tracking-[0.35em]" style={{ ...caps, color: C.goldLight }}>
                Moments
              </p>
              <div data-st="moments" className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-8 gap-5 overflow-x-auto px-8 pb-6 md:mx-0" style={{ scrollbarWidth: "none" }}>
                {gallery.map((g, i) => (
                  <button key={g + i} onClick={() => box.open(i)} className="relative w-[48vw] max-w-[220px] shrink-0 snap-center" aria-label={`Open photo ${i + 1}`}>
                    <span className="absolute -inset-1.5 rounded-t-[999px] border" style={{ borderColor: `${C.gold}aa` }} aria-hidden />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g} alt="" loading="lazy" className="relative block aspect-[3/4] w-full rounded-t-[999px] object-cover transition duration-500 hover:scale-[1.03]" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <Lightbox box={box} photos={gallery} bg="rgba(60,10,8,0.96)" fg={C.goldLight} />
        </section>
      )}

      {/* ───────────── Fold 2 · The Festivities ───────────── */}
      <section className="relative px-5 pb-[12dvh] pt-[12dvh]" style={{ background: `linear-gradient(${C.deep}, ${C.red} 30%, ${C.red} 70%, ${C.deep})` }}>
        <div data-st="f2" className="mx-auto max-w-[760px] text-center">
          <p className="text-[11px] uppercase tracking-[0.35em]" style={{ ...caps, color: C.goldLight }}>
            {inv.events.length} {inv.events.length === 1 ? "celebration" : "celebrations"}
          </p>
          <h2 className="mt-3 text-[clamp(52px,15vw,110px)] uppercase leading-[0.9]" style={{ ...slab, color: C.gold }}>
            The Festivities
          </h2>
          <Divider />
          <p className="mx-auto mt-4 max-w-[34ch] text-[clamp(19px,5vw,24px)] leading-snug" style={grace}>
            {inv.message}
          </p>
        </div>

        <ol data-st="timeline" className="relative mx-auto mt-14 max-w-[880px]">
          <span data-st="thread" className="absolute bottom-0 left-[14px] top-0 w-px md:left-1/2" style={{ background: `linear-gradient(${C.gold}, ${C.goldLight}, ${C.gold})` }} aria-hidden />
          {inv.events.map((e, i) => {
            const right = i % 2 === 1;
            return (
              <li key={e.id} className="relative pb-14 last:pb-0">
                <span className="absolute left-[14px] top-3 h-3 w-3 -translate-x-1/2 rotate-45 md:left-1/2" style={{ background: C.gold, boxShadow: `0 0 0 4px ${C.red}, 0 0 0 5px ${C.gold}` }} aria-hidden />
                <div data-st="entry" className={`pl-10 md:w-1/2 md:pl-0 ${right ? "md:ml-auto md:pl-14" : "md:pr-14 md:text-right"}`}>
                  <p className="text-[12px] tracking-[0.3em]" style={{ ...caps, color: C.goldLight }}>
                    {ROMAN[i] ?? i + 1}
                  </p>
                  <h3 className="mt-1 text-[clamp(44px,12vw,84px)] uppercase leading-[0.9]" style={{ ...slab, color: C.gold }}>
                    {e.name}
                  </h3>
                  <p className="mt-3 text-[12px] uppercase tracking-[0.18em]" style={caps}>
                    {longDate(e.date)} · {e.time}
                  </p>
                  <p className="mt-1 text-[12px] uppercase tracking-[0.14em] opacity-90" style={caps}>
                    {e.venue}
                  </p>
                  {e.dress && (
                    <p className="mt-3 text-[18px]" style={{ ...grace, color: C.goldLight }}>
                      Attire · {e.dress}
                    </p>
                  )}
                  {e.note && (
                    <p className="mt-1 text-[17px] leading-snug opacity-90" style={grace}>
                      {e.note}
                    </p>
                  )}
                  <a href={directionsUrl(e, inv.city)} target="_blank" rel="noreferrer" className="mt-3 inline-block border-b pb-0.5 text-[11px] uppercase tracking-[0.22em]" style={{ ...caps, borderColor: C.gold, color: C.goldLight }}>
                    Get directions
                  </a>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ───────────── Fold 3 · Join the Celebration ───────────── */}
      <section className="relative flex min-h-[100dvh] flex-col items-center px-4 pb-14 pt-[8dvh]" style={{ background: `radial-gradient(80% 60% at 50% 40%, ${C.red}, ${C.deep})` }}>
        <div data-st="frame" className="relative w-full max-w-[560px] p-[6px]" style={{ border: `1px solid ${C.gold}` }}>
          <div className="relative px-6 pb-9 pt-14 sm:px-10" style={{ border: `3px double ${C.gold}` }}>
            {/* corner ornaments */}
            {["left-2 top-2", "right-2 top-2 rotate-90", "right-2 bottom-2 rotate-180", "left-2 bottom-2 -rotate-90"].map((p) => (
              <svg key={p} viewBox="0 0 40 40" className={`absolute h-9 w-9 ${p}`} aria-hidden>
                <path d="M2 38 V14 C2 7 7 2 14 2 H38" fill="none" stroke={C.gold} strokeWidth="1.5" />
                <path d="M8 38 V18 C8 12 12 8 18 8 H38" fill="none" stroke={C.gold} strokeWidth="0.8" />
                <circle cx="14" cy="14" r="2.2" fill={C.gold} />
              </svg>
            ))}
            <div className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-end" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/invite/peony.webp" alt="" className="w-14 -rotate-12" loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/invite/rose.webp" alt="" className="-mx-3 w-20" loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/invite/jasmine.webp" alt="" className="w-12 rotate-12" loading="lazy" />
            </div>

            <h2 className="text-center text-[clamp(40px,11vw,64px)] uppercase leading-[0.95]" style={{ ...slab, color: C.gold }}>
              Join the Celebration
            </h2>
            <p className="mt-3 text-center text-[19px]" style={grace}>
              Kindly grace us with your reply{inv.rsvp.deadline ? ` by ${shortDate(inv.rsvp.deadline)}` : ""}
            </p>

            {!rsvp.done ? (
              <form
                className="mt-8 space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  rsvp.submit();
                }}
              >
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.3em]" style={{ ...caps, color: C.goldLight }}>
                    Your name
                  </span>
                  <input
                    value={rsvp.name}
                    onChange={(e) => rsvp.setName(e.target.value)}
                    placeholder="As you'd like it written"
                    autoComplete="name"
                    className="mt-1 w-full border-b bg-transparent pb-1.5 text-[24px] outline-none placeholder:opacity-40"
                    style={{ ...grace, borderColor: C.gold, color: C.cream }}
                  />
                </label>
                <div className="space-y-2">
                  {([true, false] as const).map((v) => (
                    <button
                      key={String(v)}
                      type="button"
                      aria-pressed={rsvp.attending === v}
                      onClick={() => rsvp.setAttending(v)}
                      className="flex w-full items-center gap-3 text-left text-[21px]"
                      style={{ ...grace, color: rsvp.attending === v ? C.goldLight : C.cream, opacity: rsvp.attending === null || rsvp.attending === v ? 1 : 0.6 }}
                    >
                      <span className="h-3 w-3 rotate-45 border transition" style={{ borderColor: C.gold, background: rsvp.attending === v ? C.gold : "transparent" }} />
                      {v ? "Graciously accepts" : "Regretfully declines"}
                    </button>
                  ))}
                </div>
                {rsvp.attending !== false && (
                  <div className="flex items-center justify-between border-y py-3" style={{ borderColor: `${C.gold}66` }}>
                    <span className="text-[10px] uppercase tracking-[0.3em]" style={{ ...caps, color: C.goldLight }}>
                      Number of guests
                    </span>
                    <div className="flex items-center gap-3" style={grace}>
                      <button type="button" aria-label="Fewer guests" onClick={() => rsvp.bump(-1)} className="text-2xl" style={{ color: C.gold }}>
                        −
                      </button>
                      <span className="w-6 text-center text-[26px]" aria-live="polite">
                        {rsvp.guests}
                      </span>
                      <button type="button" aria-label="More guests" onClick={() => rsvp.bump(1)} className="text-2xl" style={{ color: C.gold }}>
                        +
                      </button>
                    </div>
                  </div>
                )}
                {inv.rsvp.askEvents && rsvp.attending !== false && (
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.3em]" style={{ ...caps, color: C.goldLight }}>
                      Celebrating with us at
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inv.events.map((e) => {
                        const on = rsvp.events.includes(e.id);
                        return (
                          <button
                            key={e.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => rsvp.toggleEvent(e.id)}
                            className="border px-3 py-1 text-[11px] uppercase tracking-[0.16em] transition"
                            style={{ ...caps, borderColor: C.gold, background: on ? C.gold : "transparent", color: on ? C.wine : C.cream }}
                          >
                            {e.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {rsvp.error && (
                  <p role="alert" className="text-[18px]" style={{ ...grace, color: C.goldLight }}>
                    {rsvp.error}
                  </p>
                )}
                <button type="submit" disabled={rsvp.busy} className="w-full py-3.5 text-[13px] uppercase tracking-[0.35em] transition hover:brightness-110" style={{ ...caps, background: `linear-gradient(${C.goldLight}, ${C.gold})`, color: C.wine }}>
                  {rsvp.busy ? "Sealing…" : "Send with love"}
                </button>
              </form>
            ) : (
              <div className="mt-8 flex flex-col items-center text-center">
                {/* wax seal */}
                <div data-st="seal" className="relative h-36 w-36 overflow-hidden rounded-full">
                  <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
                    <defs>
                      <radialGradient id="st-wax" cx="38%" cy="32%" r="75%">
                        <stop offset="0" stopColor="#C8352D" />
                        <stop offset="0.55" stopColor="#8E1712" />
                        <stop offset="1" stopColor="#4E0B08" />
                      </radialGradient>
                    </defs>
                    <path d="M100 8 C128 6 150 18 166 34 C186 52 196 76 192 104 C190 134 176 160 150 178 C126 194 94 196 68 186 C38 176 16 152 10 122 C4 92 14 60 36 36 C54 18 76 10 100 8Z" fill="url(#st-wax)" />
                    <circle cx="100" cy="100" r="62" fill="none" stroke="#5E0E0A" strokeWidth="5" opacity="0.7" />
                    <circle cx="100" cy="100" r="54" fill="none" stroke="#D9655B" strokeWidth="1.5" opacity="0.5" />
                    <text x="100" y="118" textAnchor="middle" fontSize="54" fill="#5E0E0A" style={{ fontFamily: "'Cinzel'", fontWeight: 700 }}>
                      {initials}
                    </text>
                    <text x="99" y="116" textAnchor="middle" fontSize="54" fill="#D9655B" opacity="0.55" style={{ fontFamily: "'Cinzel'", fontWeight: 700 }}>
                      {initials}
                    </text>
                  </svg>
                  <span data-st="shine" className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(105deg, transparent 35%, rgba(255,220,200,0.35) 50%, transparent 65%)" }} />
                </div>
                <div data-st="sealed-text">
                  <p className="mt-6 text-[26px] leading-snug" style={{ ...grace, color: C.goldLight }}>
                    {rsvp.done.attending ? `Sealed with love, ${rsvp.done.name}.` : `Thank you, ${rsvp.done.name}. You'll be missed.`}
                  </p>
                  <p className="mt-1 text-[12px] uppercase tracking-[0.2em]" style={caps}>
                    {rsvp.done.attending ? `${rsvp.done.guests} ${rsvp.done.guests === 1 ? "guest" : "guests"} · ${rsvp.done.events.length} ${rsvp.done.events.length === 1 ? "celebration" : "celebrations"}` : "Your reply is kept"}
                  </p>
                </div>
              </div>
            )}
            <p className="mt-7 text-center text-[11px] leading-snug opacity-75" style={caps}>
              {inv.published ? "Your reply is sent securely to the couple." : DEMO_RSVP_NOTE}
            </p>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[11px] uppercase tracking-[0.22em]" style={{ ...caps, color: C.goldLight }}>
          <button onClick={act.calendar} className="border-b pb-0.5 uppercase" style={{ borderColor: C.gold }}>
            Add to calendar
          </button>
          <button onClick={act.share} className="border-b pb-0.5 uppercase" style={{ borderColor: C.gold }}>
            Share invitation
          </button>
          <a href={act.whatsapp} target="_blank" rel="noreferrer" className="border-b pb-0.5" style={{ borderColor: C.gold }}>
            WhatsApp
          </a>
          <a href={directionsUrl({ venue: inv.venue, mapsUrl: inv.mapsUrl }, inv.city)} target="_blank" rel="noreferrer" className="border-b pb-0.5" style={{ borderColor: C.gold }}>
            Directions
          </a>
        </div>
        {act.flash && (
          <p role="status" className="mt-3 text-[12px]" style={caps}>
            {act.flash}
          </p>
        )}

        <Divider />
        <p className="mt-[6dvh] max-w-[18ch] text-center text-[clamp(32px,9vw,60px)] leading-[1.05]" style={{ ...grace, color: C.goldLight }}>
          Some celebrations become memories forever.
        </p>
        <p className="mt-5 text-[11px] uppercase tracking-[0.3em]" style={caps}>
          {inv.a} & {inv.b} · {longDate(inv.date)}
        </p>
        {inv.samplePortrait && (
          <p className="mt-6 text-[10px] uppercase tracking-[0.2em] opacity-60" style={caps}>
            Portrait: fictional sample couple
          </p>
        )}
      </section>
    </div>
  );
}
