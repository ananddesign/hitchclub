"use client";

// The 3D wedding website builder: the live website fills the screen in a phone (or
// desktop) frame, and the same bottom sheet as the poster asks for one thing at a time.

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { GalleryEditor, uploadMemory } from "@/components/invite/GalleryEditor";
import { PublishPanel } from "@/components/invite/PublishPanel";
import { loadCult } from "@/lib/cult";
import { GROUND } from "@/lib/grounds";
import { coupleSlug, getInvite, normalizeInvite, putInvite, SAMPLE_PORTRAIT, sampleInvite, STORY_TITLE } from "@/lib/invite/data";
import { INVITE_THEMES } from "@/lib/invite/themes";
import type { InviteData, InviteEvent, InviteThemeId, StoryMoment } from "@/lib/invite/types";
import { cutOutPeople, trimTransparent } from "@/lib/photo-cutout";
import { fileToReference } from "@/lib/references";
import { cx, uid } from "@/lib/util";
import "../create/create.css";
import "./website.css";

const WESTERN: Omit<InviteEvent, "id">[] = [
  { name: "Welcome Drinks", date: "", time: "7:00 PM", venue: "" },
  { name: "Ceremony", date: "", time: "4:00 PM", venue: "", dress: "Formal" },
  { name: "Reception", date: "", time: "7:00 PM", venue: "", dress: "Black tie" },
];

type Step = "names" | "date" | "place" | "photo" | "words" | "ceremonies" | "story" | "gallery" | "rsvp" | "publish";
const STEPS: Step[] = ["names", "date", "place", "photo", "words", "ceremonies", "story", "gallery", "rsvp", "publish"];

export default function WebsiteBuilder() {
  const [inv, setInv] = useState<InviteData | null>(null);
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [note, setNote] = useState<string | null>(null);
  const [cutting, setCutting] = useState(false);
  const [scale, setScale] = useState(0.6);
  const [stepIdx, setStepIdx] = useState(0);
  const [folded, setFolded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const channel = useRef<BroadcastChannel | null>(null);

  // seed: saved draft → else the poster you already made → else the sample wedding
  useEffect(() => {
    channel.current = new BroadcastChannel("shaadi-invite-draft");
    (async () => {
      const wanted = new URLSearchParams(window.location.search).get("template");
      const theme = (INVITE_THEMES.some((t) => t.id === wanted) ? wanted : null) as InviteThemeId | null;
      const draft = await getInvite("draft").catch(() => null);
      if (draft) return setInv(normalizeInvite(theme ? withTheme(draft, theme) : draft));
      const base = sampleInvite(theme ?? "golden-era");
      const cult = await loadCult().catch(() => null);
      if (cult?.p1 && cult?.p2) {
        const [venue, ...city] = (cult.place || "").split(",").map((s) => s.trim());
        setInv({
          ...base,
          a: cult.p1,
          b: cult.p2,
          date: cult.date || base.date,
          venue: venue || base.venue,
          city: city.join(", ") || base.city,
          tagline: cult.tagline || base.tagline,
          portrait: cult.photoCut ? await trimTransparent(cult.photoCut) : base.portrait,
          samplePortrait: !cult.photoCut,
          slug: coupleSlug(cult.p1, cult.p2),
        });
      } else setInv(base);
    })();
    return () => channel.current?.close();
  }, []);

  // save the draft and tell the preview frame to refresh
  useEffect(() => {
    if (!inv) return;
    const t = setTimeout(async () => {
      await putInvite("draft", inv);
      channel.current?.postMessage("changed");
    }, 450);
    return () => clearTimeout(t);
  }, [inv]);

  // the sheet's height decides how much room the preview gets
  const ready = !!inv;
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => rootRef.current?.style.setProperty("--sheet", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  const W = device === "mobile" ? 390 : 1366;
  const H = device === "mobile" ? 844 : 820;
  const bezel = device === "mobile" ? 20 : 2;
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => {
      const cs = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - bezel;
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - bezel;
      setScale(Math.max(0.1, Math.min(1, w / W, h / H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H, bezel, ready]);

  const idx = Math.min(stepIdx, STEPS.length - 1);
  const step = STEPS[idx];
  const go = (n: number) => {
    setFolded(false);
    setStepIdx(Math.max(0, Math.min(STEPS.length - 1, n)));
  };
  const next = () => go(idx + 1);
  const onEnter = (e: KeyboardEvent) => e.key === "Enter" && !e.nativeEvent.isComposing && next();

  useEffect(() => {
    if (!ready || folded) return;
    const t = setTimeout(() => sheetRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true }), 260);
    return () => clearTimeout(t);
  }, [step, ready, folded]);

  if (!inv) return <div className="cr ws grid place-items-center" style={{ background: "#1f0808" }}><p className="cr-q">Opening your website…</p></div>;

  const set = (patch: Partial<InviteData>) => setInv((x) => (x ? { ...x, ...patch } : x));
  const setEvent = (id: string, patch: Partial<InviteEvent>) => set({ events: inv.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
  const theme = INVITE_THEMES.find((t) => t.id === inv.theme)!;
  const ground = GROUND[theme.poster];
  const setStory = (patch: Partial<InviteData["story"]>) => set({ story: { ...inv.story, ...patch } });
  const setMoment = (id: string, patch: Partial<StoryMoment>) => setStory({ moments: inv.story.moments.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  const readPhoto = async (f: File) => (await fileToReference(f, "mood")).dataUrl;
  const cycle = (dir: 1 | -1) => {
    const i = INVITE_THEMES.findIndex((t) => t.id === inv.theme);
    setInv((x) => (x ? withTheme(x, INVITE_THEMES[(i + dir + INVITE_THEMES.length) % INVITE_THEMES.length].id) : x));
  };
  const scrapbook = inv.theme === "save-the-date";

  const Q: Record<Step, { q: string; hint?: string; body: ReactNode; optional?: boolean; done?: boolean; tall?: boolean }> = {
    names: {
      q: "Who’s getting married?",
      hint: "Carried over from your poster. Change anything here.",
      done: !!(inv.a.trim() && inv.b.trim()),
      body: (
        <div className="cr-row">
          <input data-autofocus className="cr-input" placeholder="First name" value={inv.a} onChange={(e) => set({ a: e.target.value, slug: coupleSlug(e.target.value, inv.b) })} onKeyDown={onEnter} aria-label="Partner 1" autoComplete="off" />
          <span className="cr-amp">&amp;</span>
          <input className="cr-input" placeholder="First name" value={inv.b} onChange={(e) => set({ b: e.target.value, slug: coupleSlug(inv.a, e.target.value) })} onKeyDown={onEnter} aria-label="Partner 2" autoComplete="off" />
        </div>
      ),
    },
    date: {
      q: "When’s the big day?",
      done: !!inv.date,
      body: <input data-autofocus className="cr-input" type="date" value={inv.date} onChange={(e) => set({ date: e.target.value })} onKeyDown={onEnter} aria-label="Wedding date" />,
    },
    place: {
      q: "Where will it be?",
      done: !!inv.venue.trim(),
      body: (
        <div className="cr-stack">
          <input data-autofocus className="cr-input" placeholder="Venue" value={inv.venue} onChange={(e) => set({ venue: e.target.value })} onKeyDown={onEnter} aria-label="Venue" />
          <div className="ws-two">
            <input className="cr-input cr-input-sm" placeholder="City" value={inv.city} onChange={(e) => set({ city: e.target.value })} onKeyDown={onEnter} aria-label="City" />
            <input className="cr-input cr-input-sm" placeholder="Google Maps link (optional)" value={inv.mapsUrl} onChange={(e) => set({ mapsUrl: e.target.value })} onKeyDown={onEnter} aria-label="Google Maps link (optional)" />
          </div>
        </div>
      ),
    },
    photo: {
      q: "A photo of you two",
      optional: true,
      done: !inv.samplePortrait,
      hint: scrapbook ? "Your whole photograph is kept for the scrapbook." : "Cut out on this device and used as-is. Best: both of you, waist-up.",
      body: (
        <div className="cr-photo">
          {inv.portrait && !inv.samplePortrait ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={inv.portrait} alt="Your photo" className="ws-portrait" />
              <div>
                <p className="cr-small">{cutting ? "Cutting you out of the photo…" : "On your website."}</p>
                <div className="cr-links">
                  <button type="button" onClick={() => fileRef.current?.click()}>Replace</button>
                  <button type="button" onClick={() => set({ portrait: SAMPLE_PORTRAIT[inv.theme], samplePortrait: true })}>Remove</button>
                </div>
              </div>
            </>
          ) : (
            <button type="button" data-autofocus className="cr-drop" disabled={cutting} onClick={() => fileRef.current?.click()}>
              {cutting ? "Cutting you out…" : <><span>＋</span> Upload a photo</>}
            </button>
          )}
        </div>
      ),
    },
    words: {
      q: "What should it say?",
      optional: true,
      done: !!inv.message.trim(),
      body: (
        <div className="cr-stack">
          <input data-autofocus className="cr-input" placeholder={sampleInvite(inv.theme).tagline} value={inv.tagline} onChange={(e) => set({ tagline: e.target.value })} onKeyDown={onEnter} aria-label="Tagline" />
          <textarea className="ws-area" placeholder="A few lines inviting your guests" value={inv.message} onChange={(e) => set({ message: e.target.value })} aria-label="Invitation message" rows={3} />
        </div>
      ),
    },
    ceremonies: {
      q: "Your ceremonies",
      tall: true,
      done: inv.events.length > 0,
      body: (
        <div className="cr-stack">
          <div className="ws-chips">
            <span>Start from</span>
            <button type="button" onClick={() => set({ events: sampleInvite(inv.theme).events.map((e) => ({ ...e, id: uid("ev_") })) })}>Indian set</button>
            <button type="button" onClick={() => set({ events: WESTERN.map((e) => ({ ...e, id: uid("ev_"), date: inv.date, venue: inv.venue })) })}>Western set</button>
          </div>
          {inv.events.map((e) => (
            <div key={e.id} className="ws-card">
              <div className="ws-card-head">
                <input className="cr-input cr-input-sm" aria-label="Ceremony name" value={e.name} onChange={(ev) => setEvent(e.id, { name: ev.target.value })} />
                <button type="button" className="ws-remove" onClick={() => set({ events: inv.events.filter((x) => x.id !== e.id) })}>Remove</button>
              </div>
              <div className="ws-two">
                <input className="ws-field" type="date" aria-label="Date" value={e.date} onChange={(ev) => setEvent(e.id, { date: ev.target.value })} />
                <input className="ws-field" aria-label="Time" placeholder="Time" value={e.time} onChange={(ev) => setEvent(e.id, { time: ev.target.value })} />
                <input className="ws-field ws-wide" aria-label="Venue" placeholder="Venue" value={e.venue} onChange={(ev) => setEvent(e.id, { venue: ev.target.value })} />
                <input className="ws-field" aria-label="Dress code" placeholder="Dress code" value={e.dress ?? ""} onChange={(ev) => setEvent(e.id, { dress: ev.target.value })} />
                <input className="ws-field" aria-label="Note" placeholder="Short note" value={e.note ?? ""} onChange={(ev) => setEvent(e.id, { note: ev.target.value })} />
              </div>
            </div>
          ))}
          <button type="button" className="ws-add" onClick={() => set({ events: [...inv.events, { id: uid("ev_"), name: "New ceremony", date: inv.date, time: "", venue: inv.venue }] })}>
            + Add a ceremony
          </button>
        </div>
      ),
    },
    story: {
      q: "How it all began",
      optional: true,
      tall: true,
      done: inv.story.moments.length > 0,
      body: (
        <div className="cr-stack">
          <div className="ws-chips">
            <input className="cr-input cr-input-sm" aria-label="Story title" value={inv.story.title} onChange={(e) => setStory({ title: e.target.value })} />
            <button type="button" onClick={() => setStory(sampleInvite(inv.theme).story)}>Sample story</button>
          </div>
          {inv.story.moments.map((m) => (
            <div key={m.id} className="ws-card ws-moment">
              <label className="ws-thumb" title="Change photo">
                {m.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photo} alt="" />
                ) : (
                  <span>+ Photo</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) setMoment(m.id, { photo: await readPhoto(f).catch(() => m.photo) });
                  }}
                />
              </label>
              <div className="cr-stack ws-gap">
                <div className="ws-when">
                  <input className="ws-field" aria-label="When" placeholder="2019" value={m.when} onChange={(e) => setMoment(m.id, { when: e.target.value })} />
                  <input className="ws-field" aria-label="Moment title" placeholder="How we met" value={m.title} onChange={(e) => setMoment(m.id, { title: e.target.value })} />
                </div>
                <textarea className="ws-field ws-text" aria-label="Moment text" value={m.text} onChange={(e) => setMoment(m.id, { text: e.target.value })} rows={2} />
                <div className="ws-row-links">
                  {m.photo && <button type="button" onClick={() => setMoment(m.id, { photo: null })}>Remove photo</button>}
                  <button type="button" className="ws-remove" onClick={() => setStory({ moments: inv.story.moments.filter((x) => x.id !== m.id) })}>Remove moment</button>
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="ws-add" onClick={() => setStory({ moments: [...inv.story.moments, { id: uid("m_"), when: "", title: "", text: "", photo: null }] })}>
            + Add a moment
          </button>
        </div>
      ),
    },
    gallery: {
      q: "Your favourite photographs",
      optional: true,
      tall: true,
      done: (inv.galleryPhotos?.length ?? 0) > 0,
      body: (
        <div className="ws-legacy">
          <GalleryEditor inv={inv} onChange={(photos) => set({ galleryPhotos: photos, story: { ...inv.story, gallery: photos.map((p) => p.src) } })} />
        </div>
      ),
    },
    rsvp: {
      q: "Guest replies",
      tall: true,
      body: (
        <div className="cr-stack">
          <label className="ws-check"><input type="checkbox" checked={inv.rsvp.enabled} onChange={(e) => set({ rsvp: { ...inv.rsvp, enabled: e.target.checked } })} /> Accept RSVPs on the website</label>
          {inv.rsvp.enabled && (
            <>
              <div className="ws-two">
                <label className="ws-lab">Reply by<input className="ws-field" type="date" value={inv.rsvp.deadline} onChange={(e) => set({ rsvp: { ...inv.rsvp, deadline: e.target.value } })} /></label>
                <label className="ws-lab">Guests per reply<input className="ws-field" type="number" min={1} max={12} value={inv.rsvp.maxGuests} onChange={(e) => set({ rsvp: { ...inv.rsvp, maxGuests: Math.max(1, Number(e.target.value) || 1) } })} /></label>
              </div>
              <label className="ws-check"><input type="checkbox" checked={inv.rsvp.askEvents} onChange={(e) => set({ rsvp: { ...inv.rsvp, askEvents: e.target.checked } })} /> Let guests pick which ceremonies they’ll attend</label>
            </>
          )}
          <div className="ws-two">
            <input className="ws-field" aria-label="Couple monogram" placeholder="Monogram (optional)" maxLength={8} value={inv.monogram || ""} onChange={(e) => set({ monogram: e.target.value })} />
            <input className="ws-field" aria-label="Music URL (optional)" placeholder="Music URL (optional)" value={inv.music ?? ""} onChange={(e) => set({ music: e.target.value || null })} />
          </div>
        </div>
      ),
    },
    publish: {
      q: inv.a && inv.b ? `${inv.a} & ${inv.b}, you’re live soon.` : "Ready to share",
      hint: "Choose your link and an owner password, then publish. You’ll get a link and a QR code to send on WhatsApp.",
      tall: true,
      body: (
        <div className="ws-legacy ws-publish">
          <PublishPanel inv={inv} onLoad={setInv} />
        </div>
      ),
    },
  };
  const cur = Q[step];

  return (
    <div ref={rootRef} className={cx("cr ws", ground.light && "cr-light")} style={{ background: ground.bg }}>
      <header className="cr-top">
        <Link href="/" className="cr-logo" aria-label="Hitchclub home">hitchclub</Link>
        <div className="cr-design" aria-label="Design">
          <button type="button" onClick={() => cycle(-1)} aria-label="Previous design">←</button>
          <span>{theme.name}</span>
          <button type="button" onClick={() => cycle(1)} aria-label="Next design">→</button>
        </div>
        <div className="ws-device" role="group" aria-label="Preview size">
          {(["mobile", "desktop"] as const).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)}>{d === "mobile" ? "Phone" : "Desktop"}</button>
          ))}
        </div>
      </header>

      <main ref={stageRef} className="cr-stage ws-stage">
        <div className={cx("ws-frame", device === "mobile" ? "is-phone" : "is-desktop")} style={{ width: W * scale + bezel, height: H * scale + bezel, borderRadius: device === "mobile" ? Math.round(10 + 48 * scale) : 6 }}>
          <iframe
            key={`${inv.theme}-${device}`}
            title="Your website, live"
            src={`/templates/interactive/${inv.theme}?draft=1`}
            style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0", border: 0 }}
          />
        </div>
      </main>

      <section ref={sheetRef} className={cx("cr-sheet", folded && "is-folded", cur.tall && "is-tall")} aria-label="Build your website">
        <button type="button" className="cr-handle" onClick={() => setFolded(!folded)} aria-label={folded ? "Open the editor" : "Show the full preview"} aria-expanded={!folded} />
        <div className="cr-progress" aria-hidden>
          {STEPS.map((s, i) => (
            <button key={s} type="button" className={cx(i <= idx && "is-on")} onClick={() => go(i)} tabIndex={-1} />
          ))}
        </div>
        <p className="cr-count">
          {idx + 1} of {STEPS.length}
          {cur.optional && " · optional"}
        </p>
        <h1 className="cr-q" onClick={() => folded && setFolded(false)}>{cur.q}</h1>
        <div className="cr-body ws-body" key={step}>
          {cur.hint && <p className="cr-hint">{cur.hint}</p>}
          {cur.body}
          {note && (step === "photo") && <p className="cr-small cr-err" role="alert">{note}</p>}
        </div>
        <div className="cr-nav">
          <button type="button" className="cr-back" onClick={() => go(idx - 1)} disabled={idx === 0}>
            ← Back
          </button>
          {step !== "publish" && (
            <button type="button" className="cr-btn cr-btn-primary cr-next" onClick={next}>
              {cur.optional && !cur.done ? "Skip" : "Next"} →
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            setCutting(true);
            setNote(null);
            try {
              const ref = await fileToReference(f, "portrait");
              const cut = scrapbook ? (await uploadMemory(f)).src : await trimTransparent(await cutOutPeople(ref.dataUrl, { accessories: true }));
              set({ portrait: cut, samplePortrait: false });
            } catch (err) {
              setNote(err instanceof Error ? err.message : "Couldn't read that photo");
            } finally {
              setCutting(false);
            }
          }}
        />
      </section>
    </div>
  );
}

function withTheme(x: InviteData, theme: InviteThemeId): InviteData {
  const prevDefault = sampleInvite(x.theme).tagline;
  return {
    ...x,
    theme,
    tagline: !x.tagline || x.tagline === prevDefault ? sampleInvite(theme).tagline : x.tagline,
    portrait: x.samplePortrait ? SAMPLE_PORTRAIT[theme] : x.portrait,
    story: x.story && x.story.title === STORY_TITLE[x.theme] ? { ...x.story, title: STORY_TITLE[theme] } : x.story,
  };
}
