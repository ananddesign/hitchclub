"use client";

// Shared interactive-invite engine: motion setup, music, scroll cue, RSVP state,
// sharing. Themes own their look; this file owns behaviour that must stay identical.

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Kit } from "@/components/poster/kit";
import { downloadCalendar, saveDemoRsvp, shareInvite, whatsappUrl } from "@/lib/invite/data";
import type { InviteData, RsvpEntry } from "@/lib/invite/types";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Runs a theme's GSAP timelines inside a scoped context. With reduced motion the
 * setup never runs, so every element stays in its natural, fully visible state
 * (all hidden "from" states are set by GSAP, never by CSS).
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: (ctx: { mobile: boolean }) => void, deps: unknown[] = []) {
  useIsoLayoutEffect(() => {
    if (!scope.current) return;
    const mm = gsap.matchMedia(scope.current);
    mm.add({ ok: "(prefers-reduced-motion: no-preference)", mobile: "(max-width: 767px)" }, (c) => {
      if (!c.conditions?.ok) return;
      setup({ mobile: !!c.conditions?.mobile });
    });
    // fonts change text metrics; recompute trigger positions once they're in
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Minimal Kit for reusing the poster ornaments (Lotus etc. only need unique ids). */
export const miniKit = (prefix: string) => ({ id: (s: string) => `${prefix}${s}`, W: 100, H: 100 }) as unknown as Kit;

/* ---------- music: the couple's track, or a softly generated tanpura drone ---------- */

function startTanpura(): () => void {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ac = new AC();
  const master = ac.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.22, ac.currentTime + 2.5);
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1400;
  lp.connect(master).connect(ac.destination);
  // Pa – Sa' – Sa' – Sa, the classic tanpura cycle (Sa = C#3)
  const sa = 138.59;
  const notes = [sa * 1.5, sa * 2, sa * 2, sa];
  let i = 0;
  const pluck = () => {
    const t = ac.currentTime;
    const f = notes[i++ % notes.length];
    for (const [mult, amp] of [[1, 0.5], [2, 0.22], [3, 0.12], [4.02, 0.06]] as const) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "triangle";
      o.frequency.value = f * mult;
      o.detune.value = (Math.random() - 0.5) * 6; // the jawari buzz, very gently
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 3.6);
      o.connect(g).connect(lp);
      o.start(t);
      o.stop(t + 3.7);
    }
  };
  pluck();
  const id = window.setInterval(pluck, 1150);
  return () => {
    window.clearInterval(id);
    master.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6);
    setTimeout(() => ac.close(), 700);
  };
}

export function MusicToggle({ src, className, label }: { src: string | null; className?: string; label?: (on: boolean) => string }) {
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const toggle = () => {
    if (on) {
      stop.current?.();
      stop.current = null;
      setOn(false);
      return;
    }
    // only ever starts from a tap — never autoplay
    if (src) {
      const a = new Audio(src);
      a.loop = true;
      a.volume = 0.6;
      a.play().catch(() => setOn(false));
      stop.current = () => a.pause();
    } else stop.current = startTanpura();
    setOn(true);
  };
  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? "Pause music" : "Play music"} className={className}>
      <span className="flex h-3 items-end gap-[2px]" aria-hidden>
        {[0.5, 1, 0.7, 0.9].map((h, i) => (
          <span
            key={i}
            className="w-[2px] rounded-full bg-current"
            style={{ height: `${h * 100}%`, animation: on ? `inviteEq .${7 + i}s ease-in-out ${i * 0.1}s infinite alternate` : "none", opacity: on ? 1 : 0.55 }}
          />
        ))}
      </span>
      <span>{label ? label(on) : on ? "Sound on" : "Sound"}</span>
    </button>
  );
}

export function ScrollCue({ color, label = "Scroll" }: { color: string; label?: string }) {
  return (
    <div className="pointer-events-none flex flex-col items-center gap-2" style={{ color }} data-cue>
      <span className="text-[10px] uppercase tracking-[0.3em]">{label}</span>
      <span className="relative block h-10 w-px overflow-hidden" style={{ background: `${color}33` }}>
        <span className="absolute inset-x-0 top-0 h-1/2" style={{ background: color, animation: "inviteCue 1.8s ease-in-out infinite" }} />
      </span>
    </div>
  );
}

/* ---------- RSVP ---------- */

export function useRsvp(inv: InviteData) {
  const [name, setName] = useState("");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [events, setEvents] = useState<string[]>(() => inv.events.map((e) => e.id));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<RsvpEntry | null>(null);

  const toggleEvent = (id: string) => setEvents((ev) => (ev.includes(id) ? ev.filter((x) => x !== id) : [...ev, id]));
  // functional update, so quick repeated taps all count
  const bump = (delta: number) => setGuests((g) => Math.max(1, Math.min(inv.rsvp.maxGuests || 1, g + delta)));

  async function submit() {
    if (!name.trim()) return setError("Please add your name.");
    if (attending === null) return setError("Please let us know if you can make it.");
    setError(null);
    setBusy(true);
    try {
      const entry = { invite: inv.slug, name: name.trim(), attending, guests: attending ? guests : 0, events: attending ? events : [] };
      if (inv.published) {
        const response = await fetch(`/api/weddings/${encodeURIComponent(inv.slug)}/rsvp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Your reply could not be saved.");
        setDone(result);
      } else setDone(await saveDemoRsvp(entry));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn't save your reply. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return { name, setName, attending, setAttending, guests, bump, events, toggleEvent, error, busy, done, submit, reset: () => setDone(null) };
}

export type Rsvp = ReturnType<typeof useRsvp>;

/** Honest note shown under every RSVP. */
export const DEMO_RSVP_NOTE = "Demo RSVP: your reply is saved only in this browser — nothing is sent to the couple yet.";

/* ---------- share / calendar ---------- */

export function useInviteActions(inv: InviteData) {
  const [flash, setFlash] = useState<string | null>(null);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 2600);
    return () => clearTimeout(t);
  }, [flash]);
  // read after mount so server and client render the same markup
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href.split("#")[0]), []);
  return {
    flash,
    calendar: () => {
      downloadCalendar(inv);
      setFlash("Calendar file downloaded");
    },
    share: async () => {
      const r = await shareInvite(inv, url);
      if (r === "copied") setFlash("Link copied");
      if (r === "failed") setFlash("Couldn't share — copy the address bar link instead");
    },
    copy: async () => {
      try {
        await navigator.clipboard.writeText(url);
        setFlash("Link copied");
      } catch {
        setFlash("Couldn't copy the link");
      }
    },
    whatsapp: whatsappUrl(inv, url),
  };
}

/**
 * Film/paper grain as a fixed overlay. The noise tile is alpha-only specks, so it
 * needs no blend mode (blend modes force the whole page to recomposite on scroll).
 */
export function GrainOverlay({ opacity = 0.12, light = false }: { opacity?: number; light?: boolean }) {
  const tone = light ? "1" : "0";
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60]"
      style={{
        opacity,
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${tone}  0 0 0 0 ${tone}  0 0 0 0 ${tone}  0 0 0 2.2 -1.05'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
      }}
    />
  );
}

/* ---------- photo lightbox (shared behaviour; each theme passes its own colours) ---------- */

export function useLightbox(photos: string[]) {
  const [index, setIndex] = useState<number | null>(null);
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, photos.length]);
  return { index, open: (i: number) => setIndex(i), close: () => setIndex(null), step: (d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)) };
}

export function Lightbox({ box, photos, bg, fg, filter }: { box: ReturnType<typeof useLightbox>; photos: string[]; bg: string; fg: string; filter?: string }) {
  const touch = useRef<number | null>(null);
  if (box.index === null) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ background: bg }}
      onClick={box.close}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) box.step(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[box.index]} alt="" className="max-h-[86dvh] max-w-full object-contain shadow-2xl" style={{ filter }} onClick={(e) => e.stopPropagation()} />
      <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-6 text-[12px] uppercase tracking-[0.25em]" style={{ color: fg }}>
        <button onClick={(e) => (e.stopPropagation(), box.step(-1))} aria-label="Previous photo" className="px-3 py-2">
          ←
        </button>
        <span>
          {box.index + 1} / {photos.length}
        </span>
        <button onClick={(e) => (e.stopPropagation(), box.step(1))} aria-label="Next photo" className="px-3 py-2">
          →
        </button>
      </div>
      <button onClick={box.close} aria-label="Close" className="absolute right-4 top-4 px-3 py-2 text-[12px] uppercase tracking-[0.25em]" style={{ color: fg }}>
        Close ✕
      </button>
    </div>
  );
}
