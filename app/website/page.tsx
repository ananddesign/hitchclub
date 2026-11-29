"use client";

import Link from "next/link";
import { GalleryEditor, uploadMemory } from "@/components/invite/GalleryEditor";
import { PublishPanel } from "@/components/invite/PublishPanel";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { OutputSwitch } from "@/components/ui/OutputSwitch";
import { Wordmark } from "@/components/ui/SiteHeader";
import { loadCult } from "@/lib/cult";
import { websiteToPoster } from "@/lib/handoff";
import { coupleSlug, getInvite, normalizeInvite, putInvite, SAMPLE_PORTRAIT, sampleInvite, STORY_TITLE } from "@/lib/invite/data";
import { INVITE_THEMES } from "@/lib/invite/themes";
import type { InviteData, InviteEvent, InviteThemeId, StoryMoment } from "@/lib/invite/types";
import { cutOutPeople, trimTransparent } from "@/lib/photo-cutout";
import { fileToReference } from "@/lib/references";
import { cx, uid } from "@/lib/util";

const WESTERN: Omit<InviteEvent, "id">[] = [
  { name: "Welcome Drinks", date: "", time: "7:00 PM", venue: "" },
  { name: "Ceremony", date: "", time: "4:00 PM", venue: "", dress: "Formal" },
  { name: "Reception", date: "", time: "7:00 PM", venue: "", dress: "Black tie" },
];

/** Interactive-website builder: template, personalisation, live device preview, share link. */
export default function WebsiteBuilder() {
  const [inv, setInv] = useState<InviteData | null>(null);
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [note, setNote] = useState<string | null>(null);
  const [cutting, setCutting] = useState(false);
  const frameBox = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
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

  const W = device === "mobile" ? 390 : 1366;
  const H = device === "mobile" ? 844 : 820;
  useLayoutEffect(() => {
    const el = frameBox.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, (el.clientWidth - 8) / W, (el.clientHeight - 8) / H));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H]);

  if (!inv) return <div className="grid min-h-screen place-items-center font-serif text-2xl italic text-mute">Opening the website studio…</div>;

  const set = (patch: Partial<InviteData>) => setInv((x) => (x ? { ...x, ...patch } : x));
  const setEvent = (id: string, patch: Partial<InviteEvent>) => set({ events: inv.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
  const theme = INVITE_THEMES.find((t) => t.id === inv.theme)!;
  const setStory = (patch: Partial<InviteData["story"]>) => set({ story: { ...inv.story, ...patch } });
  const setMoment = (id: string, patch: Partial<StoryMoment>) => setStory({ moments: inv.story.moments.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  const readPhoto = async (f: File) => (await fileToReference(f, "mood")).dataUrl;


  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-4 sm:px-6">
        <Wordmark />
        <Link href="/#websites" className="text-[13px] text-ink-2 hover:text-ink">
          ← All templates
        </Link>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <section className="min-w-0 space-y-8">
          <div>
            <p className="eyebrow mb-2">Interactive website</p>
            <h1 className="font-serif text-5xl leading-none">
              Make it <em className="text-sindoor">move.</em>
            </h1>
            <p className="mt-3 text-ink-2">Your poster, turned into an invitation your guests open on WhatsApp: the poster in motion, your story, the ceremonies and an RSVP.</p>
          </div>

          <OutputSwitch
            value="website"
            busy={switching}
            onChange={async () => {
              setSwitching(true);
              // carry names, date, venue, tagline and photo back to the poster
              await putInvite("draft", inv);
              await websiteToPoster(inv);
              router.push(`/create?template=${theme.poster}`);
            }}
          />

          <div>
            <p className="label">1 · Design</p>
            <div className="grid grid-cols-3 gap-2">
              {INVITE_THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setInv((x) => (x ? withTheme(x, t.id) : x))}
                  className={cx("rounded-md border p-3 text-left transition", inv.theme === t.id ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink")}
                  aria-pressed={inv.theme === t.id}
                >
                  <span className="block font-serif text-xl leading-none">{t.name}</span>
                  <a href={`/templates/interactive/${t.id}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className={cx("mt-2 inline-block text-[11px] underline underline-offset-2", inv.theme === t.id ? "text-paper/70" : "text-mute")}>
                    Live demo ↗
                  </a>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="label">2 · The two of you</p>
            <div className="grid grid-cols-2 gap-2">
              <input className="field" aria-label="Partner 1" value={inv.a} onChange={(e) => set({ a: e.target.value, slug: coupleSlug(e.target.value, inv.b) })} />
              <input className="field" aria-label="Partner 2" value={inv.b} onChange={(e) => set({ b: e.target.value, slug: coupleSlug(inv.a, e.target.value) })} />
              <input className="field" type="date" aria-label="Wedding date" value={inv.date} onChange={(e) => set({ date: e.target.value })} />
              <input className="field" aria-label="City" placeholder="City" value={inv.city} onChange={(e) => set({ city: e.target.value })} />
              <input className="field col-span-2" aria-label="Venue" placeholder="Venue" value={inv.venue} onChange={(e) => set({ venue: e.target.value })} />
              <input className="field col-span-2" aria-label="Google Maps link (optional)" placeholder="Google Maps link (optional)" value={inv.mapsUrl} onChange={(e) => set({ mapsUrl: e.target.value })} />
              <input className="field col-span-2" aria-label="Tagline" placeholder={sampleInvite(inv.theme).tagline} value={inv.tagline} onChange={(e) => set({ tagline: e.target.value })} />
              <textarea className="field col-span-2 min-h-[90px]" aria-label="Invitation message" value={inv.message} onChange={(e) => set({ message: e.target.value })} />
            </div>
            <div className="flex items-center gap-3">
              {inv.portrait && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={inv.portrait} alt="Portrait" className="h-14 w-14 rounded bg-paper-2 object-contain" />
              )}
              <button className="btn-ghost btn-sm" disabled={cutting} onClick={() => fileRef.current?.click()}>
                {cutting ? "Cutting you out…" : inv.samplePortrait ? "Upload your photo" : "Replace photo"}
              </button>
              {inv.samplePortrait && inv.portrait && <span className="text-[12px] text-mute">Showing the fictional sample couple</span>}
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
                  try {
                    const ref = await fileToReference(f, "portrait");
                    const cut = inv.theme === "save-the-date" ? (await uploadMemory(f)).src : await trimTransparent(await cutOutPeople(ref.dataUrl, { accessories: true }));
                    set({ portrait: cut, samplePortrait: false });
                  } catch (err) {
                    setNote(err instanceof Error ? err.message : "Couldn't read that photo");
                  } finally {
                    setCutting(false);
                  }
                }}
              />
            </div>
            <p className="text-[12px] text-mute">{inv.theme === "save-the-date" ? "Your whole photograph is preserved for the scrapbook." : "Your photo is cut out on this device. Best: both of you, waist-up."}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <p className="label !mb-0">3 · Ceremonies</p>
              <div className="flex gap-1.5">
                <button className="chip" onClick={() => set({ events: sampleInvite(inv.theme).events.map((e) => ({ ...e, id: uid("ev_") })) })}>
                  Indian set
                </button>
                <button className="chip" onClick={() => set({ events: WESTERN.map((e) => ({ ...e, id: uid("ev_"), date: inv.date, venue: inv.venue })) })}>
                  Western set
                </button>
              </div>
            </div>
            {inv.events.map((e) => (
              <div key={e.id} className="space-y-2 rounded-md border border-line bg-card p-3">
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input className="field font-medium" aria-label="Ceremony name" value={e.name} onChange={(ev) => setEvent(e.id, { name: ev.target.value })} />
                  <button className="text-[12px] text-sindoor" onClick={() => set({ events: inv.events.filter((x) => x.id !== e.id) })}>
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input className="field" type="date" aria-label="Date" value={e.date} onChange={(ev) => setEvent(e.id, { date: ev.target.value })} />
                  <input className="field" aria-label="Time" placeholder="Time" value={e.time} onChange={(ev) => setEvent(e.id, { time: ev.target.value })} />
                  <input className="field col-span-2" aria-label="Venue" placeholder="Venue" value={e.venue} onChange={(ev) => setEvent(e.id, { venue: ev.target.value })} />
                  <input className="field" aria-label="Dress code" placeholder="Dress code" value={e.dress ?? ""} onChange={(ev) => setEvent(e.id, { dress: ev.target.value })} />
                  <input className="field" aria-label="Note" placeholder="Short note" value={e.note ?? ""} onChange={(ev) => setEvent(e.id, { note: ev.target.value })} />
                </div>
              </div>
            ))}
            <button className="btn-ghost btn-sm" onClick={() => set({ events: [...inv.events, { id: uid("ev_"), name: "New ceremony", date: inv.date, time: "", venue: inv.venue }] })}>
              + Add ceremony
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <p className="label !mb-0">4 · Our story</p>
              <button className="chip" onClick={() => setStory(sampleInvite(inv.theme).story)}>
                Sample story
              </button>
            </div>
            <input className="field" aria-label="Story title" value={inv.story.title} onChange={(e) => setStory({ title: e.target.value })} />
            {inv.story.moments.map((m) => (
              <div key={m.id} className="grid grid-cols-[72px_1fr] gap-3 rounded-md border border-line bg-card p-3">
                <label className="relative block aspect-[4/5] cursor-pointer overflow-hidden rounded bg-paper-2" title="Change photo">
                  {m.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.photo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-[11px] text-mute">+ Photo</span>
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
                <div className="min-w-0 space-y-2">
                  <div className="grid grid-cols-[84px_1fr] gap-2">
                    <input className="field" aria-label="When" placeholder="2019" value={m.when} onChange={(e) => setMoment(m.id, { when: e.target.value })} />
                    <input className="field" aria-label="Moment title" placeholder="How we met" value={m.title} onChange={(e) => setMoment(m.id, { title: e.target.value })} />
                  </div>
                  <textarea className="field min-h-[64px] text-[14px]" aria-label="Moment text" value={m.text} onChange={(e) => setMoment(m.id, { text: e.target.value })} />
                  <div className="flex gap-3 text-[12px]">
                    {m.photo && (
                      <button className="text-ink-2 underline" onClick={() => setMoment(m.id, { photo: null })}>
                        Remove photo
                      </button>
                    )}
                    <button className="text-sindoor" onClick={() => setStory({ moments: inv.story.moments.filter((x) => x.id !== m.id) })}>
                      Remove moment
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button className="btn-ghost btn-sm" onClick={() => setStory({ moments: [...inv.story.moments, { id: uid("m_"), when: "", title: "", text: "", photo: null }] })}>
              + Add a moment
            </button>

            <GalleryEditor inv={inv} onChange={photos => set({ galleryPhotos: photos, story: { ...inv.story, gallery: photos.map(p => p.src) } })} />
          </div>

          <div className="space-y-2">
            <p className="label">5 · RSVP</p>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inv.rsvp.enabled} onChange={e => set({ rsvp: { ...inv.rsvp, enabled: e.target.checked } })} />Accept guest replies</label>
            <input className="field" aria-label="Couple monogram" placeholder="Couple monogram (optional)" maxLength={8} value={inv.monogram || ""} onChange={e => set({monogram:e.target.value})} />
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[13px] text-ink-2">
                Reply by
                <input className="field mt-1" type="date" value={inv.rsvp.deadline} onChange={(e) => set({ rsvp: { ...inv.rsvp, deadline: e.target.value } })} />
              </label>
              <label className="text-[13px] text-ink-2">
                Max guests per reply
                <input className="field mt-1" type="number" min={1} max={12} value={inv.rsvp.maxGuests} onChange={(e) => set({ rsvp: { ...inv.rsvp, maxGuests: Math.max(1, Number(e.target.value) || 1) } })} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-[14px]">
              <input type="checkbox" className="accent-sindoor" checked={inv.rsvp.askEvents} onChange={(e) => set({ rsvp: { ...inv.rsvp, askEvents: e.target.checked } })} />
              Let guests pick which ceremonies they'll attend
            </label>
            <input className="field" aria-label="Music URL (optional)" placeholder="Background music URL (optional — leave blank for no music)" value={inv.music ?? ""} onChange={(e) => set({ music: e.target.value || null })} />
          </div>

          <PublishPanel inv={inv} onLoad={setInv} />

        </section>

        {/* preview */}
        <section className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-serif text-xl">{theme.name} · live preview</p>
            <div className="flex gap-1">
              {(["mobile", "desktop"] as const).map((d) => (
                <button key={d} className="chip capitalize" data-on={device === d} onClick={() => setDevice(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div ref={frameBox} className="relative grid h-[min(84vh,900px)] place-items-center overflow-hidden rounded-xl bg-paper-2">
            <div className={cx("overflow-hidden bg-black shadow-2xl", device === "mobile" ? "rounded-[38px] border-[10px] border-ink" : "rounded-md border border-ink/30")} style={{ width: W * scale + (device === "mobile" ? 20 : 2), height: H * scale + (device === "mobile" ? 20 : 2) }}>
              <iframe
                key={`${inv.theme}-${device}`}
                title="Invitation preview"
                src={`/templates/interactive/${inv.theme}?draft=1`}
                style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0", border: 0 }}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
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
