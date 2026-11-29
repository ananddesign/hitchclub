"use client";

// Hitchclub landing page. The opening follows the 2 Authenticators reference
// (see docs/landing-reference-map.md); the pinned stage then becomes a scroll-driven
// showcase of the six designs: one turning card, the design's own colour, and its
// live website scrolling inside a phone. GSAP + ScrollTrigger on native scroll.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SamplePoster } from "@/components/cult/SamplePoster";
import { cultTemplate, type CultTemplateId } from "@/lib/cult";
import { POSTER_WEBSITE } from "@/lib/handoff";
import { GROUND } from "@/lib/grounds";
import { INVITE_THEMES } from "@/lib/invite/themes";
import { gsap, ScrollTrigger, useMotion } from "@/components/invite/engine";
import { FolkFlower } from "@/components/poster/kit";
import "./hitch.css";

/* ---------- designs ---------- */

const DESIGN_IDS: CultTemplateId[] = ["golden-era", "pyaar", "stri", "celestial", "polaroid", "couture"];
const DARK = "#1f0808";
const liveHref = (id: CultTemplateId) => `/templates/interactive/${POSTER_WEBSITE[id]}`;
const blurb = (id: CultTemplateId) => INVITE_THEMES.find((t) => t.poster === id)?.blurb ?? cultTemplate(id).blurb;
const pad = (n: number) => String(n).padStart(2, "0");
const reducedMotion = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- type helpers ---------- */

/** One typeset line, split into characters ranked by distance from the line's centre. */
function CharLine({ text }: { text: string }) {
  const mid = (text.length - 1) / 2;
  return (
    <span className="hh-cl" aria-hidden>
      {[...text].map((c, i) => (
        <span key={i} className="ch" data-r={Math.round(Math.abs(i - mid))}>
          <span className="ch-i">{c === " " ? " " : c}</span>
        </span>
      ))}
    </span>
  );
}

function Btn({ href, children, tone = "green", className = "" }: { href: string; children: ReactNode; tone?: "green" | "white"; className?: string }) {
  return (
    <Link href={href} className={`hh-btn hh-btn-${tone} ${className}`}>
      <span>{children}</span>
    </Link>
  );
}

/* ---------- header + menu ---------- */

function Header({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  return (
    <header className={`hh-header ${open ? "is-open" : ""}`}>
      <Link href="/" className="hh-logo" aria-label="Hitchclub home">
        hitchclub
      </Link>
      <p className="hh-tagline">Wedding invitations for the wildly in love.</p>
      <div className="hh-hright">
        <Link href="/create" className="hh-create">
          Create
        </Link>
        <Link href="/projects" className="hh-round" aria-label="Your designs" title="Your designs">
          <svg viewBox="0 0 24 24" aria-hidden>
            <circle cx="12" cy="12" r="10.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="9.6" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M5.6 18.6c1.4-2.3 3.7-3.5 6.4-3.5s5 1.2 6.4 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>
        <button type="button" className={`hh-menu-btn ${open ? "is-open" : ""}`} aria-expanded={open} aria-controls="hh-menu" onClick={() => setOpen(!open)}>
          <span className="hh-menu-label">{open ? "Close" : "Menu"}</span>
          <span className="hh-burger" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        </button>
      </div>
    </header>
  );
}

const MENU_LINKS: [string, string][] = [
  ["Designs", "/create"],
  ["Live websites", "/templates/interactive/golden-era"],
  ["Create a poster", "/create"],
  ["Create a website", "/website"],
  ["Your designs", "/projects"],
];

function Menu({ open, close }: { open: boolean; close: () => void }) {
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!open) return;
    first.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.documentElement.classList.add("hh-lock");
    window.addEventListener("keydown", key);
    return () => {
      document.documentElement.classList.remove("hh-lock");
      window.removeEventListener("keydown", key);
    };
  }, [open, close]);
  const go = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a")) close();
  };
  return (
    <>
      <div className={`hh-fond ${open ? "is-open" : ""}`} onClick={close} aria-hidden />
      <nav id="hh-menu" className={`hh-menu ${open ? "is-open" : ""}`} aria-label="Main" aria-hidden={!open} inert={!open} onClick={go}>
        <ul className="hh-menu-list">
          {MENU_LINKS.map(([label, href], n) => (
            <li key={label} style={{ "--n": n } as CSSProperties}>
              <Link ref={n === 0 ? first : undefined} href={href}>
                <span>{label}</span>
                <i aria-hidden>→</i>
              </Link>
            </li>
          ))}
        </ul>
        <div className="hh-menu-foot">
          <Btn href="/create">Create your invitation</Btn>
        </div>
      </nav>
    </>
  );
}

/* ---------- the turning card (hero → showcase) ---------- */

/** Which design is showing, with a flip to change it. Requests made mid-flip are queued. */
function useDesigns() {
  const [i, setI] = useState(0);
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0, 1]));
  const card = useRef<HTMLDivElement>(null);
  const idx = useRef(0);
  const busy = useRef(0); // timestamp of the running flip, 0 when idle
  const pending = useRef<number | null>(null);

  const flipTo = useCallback((target: number) => {
    const n = (target + DESIGN_IDS.length) % DESIGN_IDS.length;
    if (busy.current && performance.now() - busy.current < 1500) return void (pending.current = n);
    if (n === idx.current) return;
    const dir = n > idx.current ? 1 : -1;
    const swap = () => {
      idx.current = n;
      setI(n);
      setMounted((m) => new Set(m).add(n).add((n + 1) % DESIGN_IDS.length));
    };
    if (!card.current || reducedMotion()) return swap();
    busy.current = performance.now();
    gsap
      .timeline({
        onComplete: () => {
          busy.current = 0;
          const p = pending.current;
          pending.current = null;
          if (p !== null) flipTo(p);
        },
      })
      .to(card.current, { rotateY: dir * 90, duration: 0.36, ease: "power2.in" })
      .add(swap)
      .set(card.current, { rotateY: -dir * 90 })
      .to(card.current, { rotateY: 0, duration: 0.7, ease: "back.out(1.4)" });
  }, []);

  return { i, idx, mounted, card, flipTo };
}
type Designs = ReturnType<typeof useDesigns>;

function TurningCard({ d }: { d: Designs }) {
  const tilt = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    // idle sway: the card is always gently turning, so its paper edge catches the light
    const sway = gsap.fromTo(tilt.current, { rotateX: 16, rotateY: -16, rotateZ: -3 }, { rotateX: 8, rotateY: 14, rotateZ: 2, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return () => void sway.kill();
  }, []);
  const id = DESIGN_IDS[d.i];
  const t = cultTemplate(id);
  return (
    <div className="hh-hc">
      <div className="hh-hc-tilt" ref={tilt}>
        <div className="hh-hc-card" ref={d.card} style={{ "--ar": `${t.size.w} / ${t.size.h}` } as CSSProperties}>
          <Link href={`/create?template=${id}`} className="hh-hc-front" aria-label={`Personalise ${t.name}`} tabIndex={-1}>
            {DESIGN_IDS.map((x, n) =>
              d.mounted.has(n) ? (
                <div key={x} className="hh-hc-art" style={{ opacity: n === d.i ? 1 : 0 }} aria-hidden={n !== d.i}>
                  <SamplePoster template={x} className="h-full w-full" />
                </div>
              ) : null,
            )}
            <i className="hh-sheen" />
          </Link>
          {Array.from({ length: 6 }, (_, k) => (
            <div key={k} className="hh-layer" style={{ "--z": k + 1 } as CSSProperties} />
          ))}
          <div className="hh-face hh-hc-back" />
        </div>
      </div>
      <div className="hh-hc-shadow" />
    </div>
  );
}

function Counter({ d, className = "" }: { d: Designs; className?: string }) {
  return (
    <p className={`hh-hc-count ${className}`}>
      <button type="button" onClick={() => d.flipTo(d.idx.current - 1)} aria-label="Previous design">
        ←
      </button>
      <span>
        {pad(d.i + 1)} / {pad(DESIGN_IDS.length)}
      </span>
      <button type="button" onClick={() => d.flipTo(d.idx.current + 1)} aria-label="Next design">
        →
      </button>
    </p>
  );
}

/* ---------- motifs: two pieces of each design's own artwork around the phone ---------- */

const img = (src: string) => <img src={src} alt="" draggable={false} />;
const folk = (c1: string, c2: string, c3: string, petals = 6) => (
  <svg viewBox="-62 -62 124 124">
    <FolkFlower x={0} y={0} s={58} petals={petals} c1={c1} c2={c2} c3={c3} />
  </svg>
);
const MOTIFS: Record<CultTemplateId, [ReactNode, ReactNode]> = {
  "golden-era": [img("/invite/lotus.webp"), img("/invite/jasmine.webp")],
  pyaar: [folk("#B3211C", "#F2E3C3", "#4C83C3"), folk("#4C83C3", "#F2E3C3", "#B3211C", 5)],
  stri: [img("/invite/rose.webp"), img("/invite/peony.webp")],
  celestial: [img("/home/celestial-swallow.webp"), img("/home/celestial-star.webp")],
  polaroid: [
    <span key="p" className="hh-polaroid">
      <img src="/invite/scrapbook-couple.webp" alt="" draggable={false} />
      <em>a little piece of forever</em>
    </span>,
    <span key="t" className="hh-tape" />,
  ],
  couture: [img("/home/couture-butterfly-l.webp"), img("/home/couture-butterfly-r.webp")],
};

function Motifs({ id }: { id: CultTemplateId }) {
  const [a, b] = MOTIFS[id];
  return (
    <span className={`hh-motifs hh-m-${id}`} aria-hidden key={id}>
      <span className="hh-motif hh-motif-a">
        <span className="hh-motif-float">{a}</span>
      </span>
      <span className="hh-motif hh-motif-b">
        <span className="hh-motif-float">{b}</span>
      </span>
    </span>
  );
}

/* ---------- phone: the design's live website, scrolling by itself ---------- */

function Phone({ id, active }: { id: CultTemplateId; active: boolean }) {
  const screen = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [fit, setFit] = useState({ s: 0.8, h: 844 });
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // load once the showcase is reached; settle on a design before swapping pages
  useEffect(() => {
    if (!active && !src) return;
    const want = liveHref(id);
    if (want === src) return;
    const t = window.setTimeout(() => {
      setReady(false);
      setSrc(want);
    }, src ? 450 : 0);
    return () => window.clearTimeout(t);
  }, [id, active, src]);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFit({ s: el.clientWidth / 390, h: (el.clientHeight * 390) / el.clientWidth }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // gentle auto-scroll through the site, then back to the top
  useEffect(() => {
    if (!active || !ready || reducedMotion()) return;
    let raf = 0;
    let hold = 90;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const w = frame.current?.contentWindow;
      if (!w) return;
      if (hold > 0) return void hold--;
      const max = w.document.documentElement.scrollHeight - w.innerHeight;
      if (w.scrollY >= max - 2) {
        w.scrollTo(0, 0);
        hold = 120;
      } else w.scrollBy(0, 2.2);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, ready, src]);

  return (
    <Link href={liveHref(id)} className="hh-phone" aria-label={`Open the ${cultTemplate(id).name} live website`}>
      <div className="hh-phone-screen" ref={screen}>
        {src && (
          <iframe
            ref={frame}
            key={src}
            src={src}
            title={`${cultTemplate(id).name} live website preview`}
            tabIndex={-1}
            aria-hidden
            onLoad={() => window.setTimeout(() => setReady(true), 600)}
            style={{ transform: `scale(${fit.s})`, height: fit.h, opacity: ready ? 1 : 0 }}
          />
        )}
        <span className="hh-phone-island" />
      </div>
      <Motifs id={id} />
    </Link>
  );
}

/* ---------- WhatsApp concierge ---------- */

const CONCIERGE = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
const conciergeHref = () => {
  const text = encodeURIComponent("Hi Hitchclub! I'd love some help with our wedding invitation.");
  // without a number set, WhatsApp opens its own chat picker with the message ready
  return CONCIERGE ? `https://wa.me/${CONCIERGE}?text=${text}` : `https://wa.me/?text=${text}`;
};

function Concierge() {
  return (
    <a className="hh-concierge" href={conciergeHref()} target="_blank" rel="noreferrer" aria-label="Chat with the Hitchclub concierge on WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden>
        <path d="M16 3.5C9.1 3.5 3.5 9 3.5 15.8c0 2.4.7 4.6 1.9 6.5L3.6 28.5l6.4-1.7c1.8 1 3.9 1.5 6 1.5 6.9 0 12.5-5.5 12.5-12.3S22.9 3.5 16 3.5Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 9.6c-.4 0-1 .1-1.4.6-.5.5-1.4 1.4-1.4 3.3s1.4 3.8 1.6 4c.2.3 2.8 4.4 6.9 6 3.4 1.3 4.1 1.1 4.8 1 .7-.1 2.4-1 2.7-1.9.3-.9.3-1.7.2-1.9-.1-.2-.4-.3-.8-.5l-2.7-1.3c-.4-.2-.6-.2-.9.2l-1.2 1.4c-.2.3-.4.3-.8.1-.4-.2-1.6-.6-3.1-1.9-1.1-1-1.9-2.3-2.1-2.7-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.6.1-.3.1-.5 0-.7l-1.2-2.9c-.3-.7-.6-.7-.8-.7H12Z" fill="currentColor" />
      </svg>
      <span>Concierge</span>
    </a>
  );
}

/* ---------- page ---------- */

export function HitchHome() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const close = useRef(() => setOpen(false)).current;
  const d = useDesigns();
  const [inShow, setInShow] = useState(false);
  const [past, setPast] = useState(false); // scrolled away from the hero
  const id = DESIGN_IDS[d.i];
  const t = cultTemplate(id);
  const ground = GROUND[id];

  useEffect(() => {
    if (reducedMotion()) setInShow(true);
  }, []);

  // header colour follows the canvas underneath it
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: "#hh-light", start: "top 44px", end: "bottom 44px", toggleClass: { targets: ".hh-header", className: "is-dark" } });
    return () => st.kill();
  }, []);

  // the stage takes on the colour of the design on show
  useEffect(() => {
    const stage = root.current?.querySelector(".hh-stage");
    if (!stage) return;
    const bg = inShow ? ground.bg : DARK;
    if (reducedMotion()) gsap.set(stage, { backgroundColor: bg });
    else gsap.to(stage, { backgroundColor: bg, duration: 0.9, ease: "power2.out", overwrite: true });
    document.querySelector(".hh-header")?.classList.toggle("on-light", inShow && !!ground.light);
  }, [inShow, ground]);

  // in the hero (top of the page) the card turns through the designs on its own
  const { flipTo, idx } = d;
  useEffect(() => {
    if (reducedMotion()) return;
    let paused = false;
    const hero = root.current?.querySelector(".hh-b1");
    const on = () => void (paused = true);
    const off = () => void (paused = false);
    hero?.addEventListener("pointerover", on);
    hero?.addEventListener("pointerout", off);
    const timer = window.setInterval(() => !paused && document.visibilityState === "visible" && window.scrollY < 40 && flipTo(idx.current + 1), 3800);
    return () => {
      window.clearInterval(timer);
      hero?.removeEventListener("pointerover", on);
      hero?.removeEventListener("pointerout", off);
    };
  }, [flipTo, idx]);

  useMotion(root, ({ mobile }) => {
    const q = gsap.utils.selector(root);
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const rank = (el: Element) => Number((el as HTMLElement).dataset.r || 0);
    const hc = q(".hh-hc")[0] as HTMLElement;

    /* opening (time-based): only when the page starts at the top, so a reload or
       resize mid-page never brings the hero's text back over the showcase */
    const intro = gsap.timeline({ defaults: { ease: "expo.out" } }).to(q(".hh-curtain"), { autoAlpha: 0, duration: 0.7, ease: "power2.inOut" });
    if (window.scrollY < 10)
      intro
        .from(q(".hh-h1 .ch-i"), { yPercent: 115, duration: 1.5, stagger: (_i: number, el: Element) => rank(el.parentElement!) * 0.045 }, 0.25)
        .from(q(".hh-hc-in"), { yPercent: 45, autoAlpha: 0, duration: 1.8 }, 0.4)
        .fromTo(q(".hh-header > *, .hh-cols p, .hh-cue, .hh-hc-cap"), { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 0.9);

    /* card: from its hero spot to the showcase spot (measured, so it re-fits on resize) */
    const heroBox = () => {
      const H = hc.offsetHeight;
      const b = parseFloat(getComputedStyle(hc).bottom) || 0;
      return { H, cx: vw() / 2, cy: vh() - b - H / 2 };
    };
    const showBox = () => ({ H: vh() * 0.68, cx: vw() * 0.25, cy: vh() * 0.54 });
    // phones: the showcase is the phone alone, so the card lifts away instead
    const small = mobile || vw() <= 900;

    const STEPS = DESIGN_IDS.length;
    // scroll position → which design is on show
    const sync = (progress: number) => {
      const time = progress * (1 + STEPS);
      setInShow(time > 0.55);
      setPast(time > 0.06);
      const n = Math.min(STEPS - 1, Math.max(0, Math.floor(time - 1)));
      // run outside this matchMedia context, so a context revert can't kill a flip halfway
      if (time > 0.55) requestAnimationFrame(() => flipTo(n));
    };
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: q(".hh-stage")[0],
          start: "top top",
          end: () => `+=${vh() * (mobile ? 5.6 : 6.4)}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (st) => sync(st.progress),
          onRefresh: (st) => sync(st.progress),
        },
      })
      .to(q(".hh-h1 .ch"), { yPercent: -120, autoAlpha: 0, duration: 0.5, ease: "power2.in", stagger: (_i: number, el: Element) => rank(el) * 0.05 }, 0)
      .to(hc, small ? { yPercent: -60, scale: 0.8, autoAlpha: 0, duration: 0.6, ease: "power2.in" } : { x: () => showBox().cx - heroBox().cx, y: () => showBox().cy - heroBox().cy, scale: () => showBox().H / heroBox().H, duration: 0.85, ease: "power2.inOut" }, 0.1)
      .from(q(".hh-phone"), small ? { yPercent: 40, autoAlpha: 0, duration: 0.6, ease: "power2.out" } : { xPercent: 70, autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 0.4)
      .from(q(".hh-show-info > *"), { y: 40, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" }, 0.5)
      .to({}, { duration: STEPS });

    gsap.fromTo(q(".hh-forever-h"), { backgroundPosition: "50% 0%" }, { backgroundPosition: "50% 100%", ease: "none", scrollTrigger: { trigger: ".hh-forever", start: "top bottom", end: "bottom top", scrub: true } });
  });

  return (
    <div className="hh" ref={root}>
      <div className="hh-curtain" aria-hidden />
      <noscript>
        <style>{".hh-curtain{display:none}"}</style>
      </noscript>
      <Header open={open} setOpen={setOpen} />
      <Menu open={open} close={close} />
      <Concierge />

      <main>
        {/* pinned stage: the hero, then the six designs one by one */}
        <section className={`hh-stage ${inShow && ground.light ? "is-light" : ""} ${past ? "is-past" : ""}`} aria-label="Love is in the details">
          <div className="hh-block hh-b1">
            <h1 className="hh-h1">
              <span className="sr-only">Love is in the details.</span>
              <CharLine text="Love is" />
              <CharLine text="in the details" />
            </h1>
            <div className="hh-hc-in">
              <TurningCard d={d} />
            </div>
            <div className="hh-cols">
              <p>Every Hitchclub invitation is made for exactly one couple.</p>
              <p>Every design comes as a poster and a live website.</p>
            </div>
            <div className="hh-hc-cap" aria-live="polite">
              <Counter d={d} />
              <p className="hh-hc-name">{t.name}</p>
              <p className="hh-hc-links">
                <Link href={`/create?template=${id}`}>Personalise</Link>
                <Link href={liveHref(id)}>See it live</Link>
              </p>
            </div>
            <span className="hh-cue" aria-hidden>
              Scroll
              <svg viewBox="0 0 34 34">
                <circle cx="17" cy="17" r="16" fill="none" stroke="currentColor" strokeWidth="1.2" />
                <path d="M17 9v15m-6-6 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </span>
          </div>

          <div className="hh-block hh-show">
            <div className="hh-show-info" aria-live="polite">
              <Counter d={d} className="hh-show-count" />
              <h2 className="hh-show-name">{t.name}</h2>
              <p className="hh-show-kind">{t.inspiredBy} · poster &amp; live website</p>
              <p className="hh-show-blurb">{blurb(id)}</p>
              <div className="hh-show-ctas">
                <Link href={`/create?template=${id}`} className="hh-cta hh-cta-primary">
                  <span>Personalise free</span>
                </Link>
                <Link href={liveHref(id)} className="hh-cta hh-cta-secondary">
                  <span>See it live</span>
                </Link>
              </div>
            </div>
            <div className="hh-phone-wrap">
              <Phone id={id} active={inShow} />
            </div>
          </div>
        </section>

        <div id="hh-light" className="hh-light">
          <footer className="hh-footer">
            <div className="hh-foot-row">
              <ul>
                <li>
                  <Link href="/create">Designs</Link>
                </li>
                <li>
                  <Link href="/templates/interactive/golden-era">Live websites</Link>
                </li>
              </ul>
              <ul>
                <li>
                  <Link href="/create">Create a poster</Link>
                </li>
                <li>
                  <Link href="/website">Create a website</Link>
                </li>
              </ul>
              <p className="hh-legal">Hitchclub designs are original artwork. The sample couples and photographs on this page are illustrative and AI-generated; your invitation uses your own photograph, cut out on your device and never redrawn.</p>
              <Btn href="/projects">Your designs</Btn>
            </div>
            <div className="hh-forever">
              <h2 className="hh-forever-h">
                Your forever
                <br />
                starts here.
              </h2>
              <Btn href="/create" className="hh-forever-btn">
                Create your invitation
              </Btn>
            </div>
            <div className="hh-end">
              <img src="/home/closing.webp" alt="A couple walking away under falling rose petals" width={1536} height={1024} loading="lazy" />
              <p>© 2026 Hitchclub</p>
              <p>Made in India</p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
