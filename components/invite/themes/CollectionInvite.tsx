"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { directionsUrl, longDate, STORY_TITLE } from "@/lib/invite/data";
import { inviteTheme } from "@/lib/invite/themes";
import type { GalleryPhoto, InviteData } from "@/lib/invite/types";
import { GrainOverlay, gsap, MusicToggle, ScrollCue, useInviteActions, useMotion, useRsvp } from "../engine";
import "./collection.css";

const ART = { garden: "/invite/celestial-art.webp", couture: "/invite/couture-art.webp" };
/** Original transparent poster sheet, cropped non-destructively to a source ornament. */
function Ornament({ kind, className = "" }: { kind: "bird" | "butterfly" | "sun" | "cloud"; className?: string }) {
  const couture = kind === "butterfly";
  const view = kind === "bird" ? "55 355 135 130" : couture ? "105 388 165 155" : kind === "sun" ? "185 785 365 205" : "145 30 185 90";
  return <svg aria-hidden="true" className={className} viewBox={view}><image href={couture ? ART.couture : ART.garden} width={couture ? 800 : 733} height={couture ? 1200 : 1100} /></svg>;
}

function Memories({ inv, mode }: { inv: InviteData; mode: string }) {
  const photos: GalleryPhoto[] = inv.galleryPhotos ?? inv.story.gallery.slice(0, 10).map((src, i) => ({ id: String(i), src, caption: "", x: 50, y: 50, zoom: 1 }));
  const [active, setActive] = useState(0);
  const [view, setView] = useState<number | null>(null);
  const start = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const step = (n: number) => setActive(i => (i + n + photos.length) % photos.length);
  useEffect(() => {
    if (view !== null) { dialog.current?.showModal(); const old = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = old; }; }
    dialog.current?.close(); opener.current?.focus();
  }, [view]);
  if (!photos.length) return null;
  return <div className={`memories memories-${mode}`}>
    <p className="collection-label">Little moments. A lifetime of love.</p>
    <div className="memory-composition" tabIndex={0} aria-label="Memories. Swipe or use left and right arrow keys to explore." onKeyDown={e => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }} onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0].clientX : null; }} onTouchEnd={e => { if (start.current !== null && Math.abs(e.changedTouches[0].clientX - start.current) > 40) step(e.changedTouches[0].clientX < start.current ? 1 : -1); start.current = null; }}>
      {photos.map((photo, i) => <button key={photo.id} tabIndex={i === active ? 0 : -1} className="memory" data-active={i === active} style={{ "--offset": (i - active + photos.length) % photos.length, "--tilt": `${(i % 3 - 1) * 7}deg` } as CSSProperties} aria-label={`Open photograph ${i + 1}${photo.caption ? `: ${photo.caption}` : ""}`} onClick={e => { opener.current = e.currentTarget; setView(i); }}>
        <span className="memory-image"><img src={photo.src} alt={photo.caption || `A memory of ${inv.a} and ${inv.b}`} loading="lazy" decoding="async" style={{ objectPosition: `${photo.x}% ${photo.y}%`, transform: `scale(${photo.zoom})` }} /></span>
        {photo.caption && <span className="memory-caption">{photo.caption}</span>}
      </button>)}
    </div>
    <button className="memory-next" onClick={() => step(1)}>Turn to another memory <span aria-hidden>♡</span></button>
    <p className="memory-hint">Swipe to explore · touch a photograph to linger</p>
    <dialog ref={dialog} aria-label="Wedding photographs" className="memory-dialog" onCancel={() => setView(null)} onKeyDown={e => { if (e.key === "ArrowRight") setView(i => i === null ? null : (i + 1) % photos.length); if (e.key === "ArrowLeft") setView(i => i === null ? null : (i - 1 + photos.length) % photos.length); }} onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0].clientX : null; }} onTouchEnd={e => { if (start.current !== null && Math.abs(e.changedTouches[0].clientX - start.current) > 60) setView(i => i === null ? null : (i + (e.changedTouches[0].clientX < start.current! ? 1 : -1) + photos.length) % photos.length); start.current = null; }}>
      <button autoFocus className="viewer-close" onClick={() => setView(null)}>Close photograph ×</button>
      {view !== null && photos[view] && <figure><img src={photos[view].original || photos[view].src} alt={photos[view].caption || `Photograph ${view + 1}`} /><figcaption>{photos[view].caption}</figcaption></figure>}
      <div className="viewer-controls"><button onClick={() => setView(i => i === null ? null : (i - 1 + photos.length) % photos.length)}>Previous</button><button onClick={() => setView(i => i === null ? null : (i + 1) % photos.length)}>Next</button></div>
    </dialog>
  </div>;
}

function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);
  const left = now === null ? null : Math.max(0, new Date(`${date}T00:00:00`).getTime() - now);
  return <p className="countdown">{left === null ? "" : left > 0 ? <><strong>{Math.floor(left / 86400000)}</strong> days <strong>{Math.floor(left / 3600000) % 24}</strong> hours <span>until our forever begins</span></> : "Our forever has begun"}</p>;
}

export function CollectionInvite({ inv }: { inv: InviteData }) {
  const mode = inv.theme === "celestial-garden" ? "garden" : inv.theme === "save-the-date" ? "scrapbook" : "couture";
  const scope = useRef<HTMLElement>(null);
  const rsvp = useRsvp(inv);
  const actions = useInviteActions(inv);
  const info = inviteTheme(inv.theme)!;
  const [personal, setPersonal] = useState(false);
  const [spark, setSpark] = useState(0);
  const initials = inv.monogram || `${inv.a[0] || ""}${inv.b[0] || ""}`;
  useMotion(scope, ({ mobile }) => {
    const q = gsap.utils.selector(scope);
    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
    if (mode !== "scrapbook") {
      tl.from(q(".hero-art"), { clipPath: "inset(100% 0 0 0)", duration: 1.8 }, 0)
        .from(q(".hero-border"), { strokeDashoffset: 100, duration: 2.4 }, 0)
        .from(q(".guide"), { x: mode === "garden" ? -80 : 75, y: 45, rotate: -20, duration: 1.8 }, .6);
    }
    if (mode === "garden") tl.from(q(".hero-sun"), { y: 90, rotate: -12, duration: 2 }, .1);
    if (mode === "scrapbook" && inv.portrait) tl.from(q(".hero-photo"), { y: -100, rotation: -14, rotationY: 18, duration: 1.8, ease: "back.out(1.15)" }, .15);
    tl.from(q(".hero-names span"), { clipPath: "inset(0 0 100% 0)", y: 24, stagger: .17, duration: 1.3 }, .45);
    q(".chapter-title,.story-note,.event-entry,.memory-composition").forEach((section: Element) => {
      gsap.from(section, { clipPath: "inset(0 0 100% 0)", y: 28, rotation: mode === "scrapbook" ? -3 : 0, duration: 1.15, stagger: .12, clearProps: "transform,clipPath", ease: "power2.inOut", scrollTrigger: { trigger: section, start: "top 85%" } });
    });
    q(".thread-path").forEach((path: Element) => gsap.from(path, { strokeDashoffset: 100, ease: "none", scrollTrigger: { trigger: path.closest(".ceremonies"), start: "top 75%", end: "bottom 70%", scrub: 1 } }));
    q(".parallax-art").forEach((el: Element) => gsap.to(el, { y: mobile ? -25 : -55, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 1.5 } }));
    if (mobile && ((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8) <= 4) return;
    q(".ambient").forEach((el: Element, i: number) => { const animation = gsap.to(el, { y: i % 2 ? 10 : -9, rotation: i % 2 ? 3 : -3, duration: 4 + i % 3, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true }); gsap.to(el, { scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", onToggle: self => self.isActive ? animation.play() : animation.pause() } }); });
  }, [mode]);
  useMotion(scope, () => {
    if (!rsvp.done) return;
    const q = gsap.utils.selector(scope);
    const closing = gsap.timeline().from(q(".confirmation-mark"), { scale: .65, rotation: -18, duration: 1.2, ease: "back.out(1.2)" }).from(q(".confirmation-thread"), { strokeDashoffset: 100, duration: 2 }, 0);
    if (mode !== "scrapbook") closing.from(q(".confirmation-bird"), { x: (i: number) => i ? 120 : -120, y: 30, duration: 1.7 }, 0);
  }, [rsvp.done]);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${(e.clientX - box.left - box.width / 2) / box.width * 8}deg`);
    e.currentTarget.style.setProperty("--my", `${-(e.clientY - box.top - box.height / 2) / box.height * 6}deg`);
  };
  return <main ref={scope} className={`collection collection-${mode}`}>
    <GrainOverlay opacity={.065} />
    {inv.music && <MusicToggle src={inv.music} className="collection-music" />}
    <section className="collection-hero" onPointerMove={move} onPointerLeave={e => { e.currentTarget.style.setProperty("--mx", "0deg"); e.currentTarget.style.setProperty("--my", "0deg"); }}>
      {mode !== "scrapbook" && <><img className="hero-art" src={ART[mode]} alt="" fetchPriority="high" /><svg className="border-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><rect className="hero-border" x="4" y="4" width="92" height="92" rx="1" pathLength="100" /></svg></>}
      {mode === "garden" && <><Ornament kind="cloud" className="hero-cloud ambient" /><Ornament kind="sun" className="hero-sun" /><button className="star-touch" aria-label="Make a wish upon a star" onClick={() => setSpark(s => s + 1)}><span key={spark} className={spark ? "sparkled" : ""}>✧</span></button></>}
      {mode === "scrapbook" && inv.portrait && <button className="hero-photo" onClick={() => setPersonal(p => !p)} aria-label="Read our personal note"><img src={inv.portrait} alt={`${inv.a} and ${inv.b}`} fetchPriority="high" /><span>{personal ? inv.message : "a little piece of forever ♡"}</span></button>}
      {mode !== "scrapbook" && inv.portrait && <img className="hero-portrait" src={inv.portrait} alt={`${inv.a} and ${inv.b}`} />}
      <div className="hero-copy"><p className="collection-label">{mode === "scrapbook" ? "SAVE the DATE" : "Together with our families"}</p><h1 className="hero-names"><span>{inv.a}</span><i>&</i><span>{inv.b}</span></h1><p className="hero-tagline">{inv.tagline}</p><p className="hero-date">{longDate(inv.date)}</p><p className="hero-venue">{inv.venue}<br />{inv.city}</p></div>
      {mode !== "scrapbook" && <button className="guide ambient" aria-label={mode === "garden" ? "Follow the golden swallow" : "Let the butterfly take flight"} onClick={e => { if (!matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.fromTo(e.currentTarget, { y: 0, rotation: 0 }, { keyframes: [{ y: -65, x: 25, rotation: -12 }, { y: 0, x: 0, rotation: 0 }], duration: 2 }); }}><Ornament kind={mode === "garden" ? "bird" : "butterfly"} /></button>}
      <div className="hero-scroll"><ScrollCue color={mode === "scrapbook" ? "#49392f" : "#ead6a1"} label="Our story unfolds" /></div>
    </section>
    <section className="chapter story-chapter">
      <header><p className="collection-label">{info.chapters[0]}</p><h2 className="chapter-title">{inv.story.title && inv.story.title !== "Our Story" ? inv.story.title : STORY_TITLE[inv.theme]}</h2></header>
      <Memories inv={inv} mode={mode} />
      {inv.story.moments.length > 0 && <div className="story-notes">{inv.story.moments.map(m => <article className="story-note" key={m.id}><p className="collection-label">{m.when}</p><h3>{m.title}</h3><p>{m.text}</p></article>)}</div>}
      <div className="ceremonies"><h2 className="chapter-title">{mode === "scrapbook" ? "Dates for your diary" : mode === "garden" ? "Beneath a golden sky" : "A tapestry of celebrations"}</h2><svg className="ceremony-thread" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden><path className="thread-path" d="M50 0 C-30 140 130 200 50 330 S-30 550 50 660 S130 860 50 1000" pathLength="100" /></svg>{inv.events.map((e, i) => <article className="event-entry" key={e.id}><span className="event-symbol" aria-hidden>{mode === "scrapbook" ? "♡" : ["☼", "❋", "✧", "☾", "❦"][i % 5]}</span><p className="event-date">{longDate(e.date)} · {e.time}</p><h3>{e.name}</h3><p>{e.venue}</p>{e.note && <p className="event-note">{e.note}</p>}{e.dress && <p className="event-dress">Dress: {e.dress}</p>}<a href={directionsUrl(e, inv.city)} target="_blank" rel="noreferrer">Get directions</a></article>)}</div>
    </section>
    <section className="chapter closing-chapter">
      {mode !== "scrapbook" && <img className="closing-art parallax-art" src={ART[mode]} loading="lazy" alt="" />}
      <div className="reply-panel"><p className="collection-label">{info.chapters[2]}</p><div className="monogram">{initials}</div><h2 className="chapter-title">{mode === "garden" ? "You belong in our stars." : mode === "scrapbook" ? "See you there?" : "With you, complete."}</h2><p className="invitation-message">{inv.message}</p><Countdown date={inv.date} />
      {inv.rsvp.enabled && !rsvp.done && <form className="collection-rsvp" onSubmit={e => { e.preventDefault(); void rsvp.submit(); }}><label>Your name<input autoComplete="name" maxLength={120} required value={rsvp.name} onChange={e => rsvp.setName(e.target.value)} /></label><fieldset><legend>Will you join us?</legend><label><input type="radio" name="attending" required checked={rsvp.attending === true} onChange={() => rsvp.setAttending(true)} /> Joyfully accept</label><label><input type="radio" name="attending" checked={rsvp.attending === false} onChange={() => rsvp.setAttending(false)} /> Regretfully decline</label></fieldset>{rsvp.attending && <><div className="guest-count"><span>Guests, including you</span><button type="button" onClick={() => rsvp.bump(-1)} aria-label="Fewer guests">−</button><output>{rsvp.guests}</output><button type="button" onClick={() => rsvp.bump(1)} aria-label="More guests">+</button></div>{inv.rsvp.askEvents && <fieldset><legend>Celebrations you’ll attend</legend>{inv.events.map(e => <label key={e.id}><input type="checkbox" checked={rsvp.events.includes(e.id)} onChange={() => rsvp.toggleEvent(e.id)} />{e.name}</label>)}</fieldset>}</>}{rsvp.error && <p role="alert">{rsvp.error}</p>}<button className="reply-submit" disabled={rsvp.busy}>{rsvp.busy ? "Sending your reply…" : mode === "garden" ? "Join Our Celebration" : mode === "scrapbook" ? "Count Me In" : "Grace Us With Your Presence"}</button>{inv.rsvp.deadline && <p className="reply-note">Kindly reply by {longDate(inv.rsvp.deadline)}</p>}{!inv.published && <p className="reply-note">Preview RSVP: saved only in this browser.</p>}</form>}
      {rsvp.done && <div className="confirmation" role="status"><svg viewBox="0 0 200 120" aria-hidden><path className="confirmation-thread" pathLength="100" d={mode === "scrapbook" ? "M55 65 L85 90 L150 20" : "M100 110 C-20 60 20 -20 100 30 C180 -20 220 60 100 110"} /></svg>{mode !== "scrapbook" && <><Ornament kind={mode === "garden" ? "bird" : "butterfly"} className="confirmation-bird" />{mode === "garden" && <Ornament kind="bird" className="confirmation-bird mirror" />}</>}<div className="confirmation-mark">{mode === "scrapbook" ? "♡" : initials}</div><h3>Thank you, {rsvp.done.name}.</h3><p>{rsvp.done.attending ? info.closing : "You’ll be with us in spirit. Thank you for letting us know."}</p><p className="reply-note">{rsvp.done.demo ? "Demo reply saved on this device." : "Your reply has been received."}</p></div>}
      <div className="invitation-actions"><button onClick={actions.calendar}>Add to calendar</button><a href={directionsUrl(inv, inv.city)} target="_blank" rel="noreferrer">Get directions</a><button onClick={actions.share}>Share invitation</button><a href={actions.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></div>{actions.flash && <p role="status">{actions.flash}</p>}</div><footer>{inv.a} & {inv.b} <span>With love, always.</span></footer>
    </section>
  </main>;
}
