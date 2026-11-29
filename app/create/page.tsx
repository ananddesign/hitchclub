"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CultPoster } from "@/components/cult/CultPoster";
import { SAMPLE } from "@/components/cult/SamplePoster";
import { OutputSwitch } from "@/components/ui/OutputSwitch";
import { Wordmark } from "@/components/ui/SiteHeader";
import { CULT_TEMPLATES, cultTemplate, emptyCultData, loadCult, saveCult, type CultData } from "@/lib/cult";
import { downloadBlob, slug, svgToBlob } from "@/lib/export";
import { hasWebsite, posterToWebsite, POSTER_WEBSITE } from "@/lib/handoff";
import { cutOutPeople } from "@/lib/photo-cutout";
import { fileToReference } from "@/lib/references";
import { cx } from "@/lib/util";

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "ok"; msg: string } | { kind: "error"; msg: string };

export default function CultCreator() {
  const [data, setData] = useState<CultData>(emptyCultData);
  const [loaded, setLoaded] = useState(false);
  const [ai, setAi] = useState<{ ai: boolean; model: string } | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [exporting, setExporting] = useState(false);
  const [cutting, setCutting] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCult().then((d) => {
      // "Use this poster" on the landing page links here with ?template=…
      const wanted = new URLSearchParams(window.location.search).get("template");
      const pick = CULT_TEMPLATES.some((t) => t.id === wanted) ? (wanted as CultData["template"]) : null;
      if (pick) setData((x) => ({ ...x, template: pick }));
      if (d) {
        const merged = { ...emptyCultData(), ...d, ...(pick ? { template: pick } : {}) };
        setData(merged);
        if (merged.photo && !merged.photoCut) void applyPhoto(merged.photo);
      }
      setLoaded(true);
    });
    fetch("/api/cult").then((r) => r.json()).then(setAi).catch(() => setAi({ ai: false, model: "" }));
  }, []);

  // autosave
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => void saveCult(data), 300);
    return () => clearTimeout(t);
  }, [data, loaded]);

  const set = (patch: Partial<CultData>) => setData((d) => ({ ...d, ...patch }));
  const tpl = cultTemplate(data.template);
  const real = !!data.photoCut;
  // What the AI is asked for depends on the template — it never redraws a real photo's faces:
  //  cult:  real photo -> flowers only ("decor"); no photo -> a fictional couple ("subject")
  //  frame: ornaments only ("decor"); the photo isn't used
  //  photo: your photo is the picture (no AI); no photo -> a fictional snapshot ("scene")
  const mode: "decor" | "subject" | "scene" | null =
    tpl.kind === "frame" ? "decor" : tpl.kind === "photo" ? (data.photo ? null : "scene") : real ? (tpl.decor ? "decor" : null) : "subject";
  const needsAi = mode !== null;
  const hasArt = mode === "decor" ? !!data.decor[data.template] : mode ? !!data.cutouts[data.template] : false;
  // Until there's a photo or generated art, preview with labelled sample artwork.
  const preview: CultData = {
    ...data,
    cutouts: real || data.photo ? data.cutouts : { ...SAMPLE.cutouts, ...data.cutouts },
    decor: { ...Object.fromEntries(CULT_TEMPLATES.filter((t) => t.kind === "frame").map((t) => [t.id, SAMPLE.decor[t.id]])), ...data.decor },
  };
  const showingSample = tpl.kind === "frame" ? !data.decor[data.template] : !real && !data.photo && !hasArt;
  const ratio = (id: CultData["template"]) => `${cultTemplate(id).size.w} / ${cultTemplate(id).size.h}`;

  async function applyPhoto(photo: string) {
    set({ photo, photoCut: null });
    setCutting(true);
    setStatus({ kind: "idle" });
    try {
      const cut = await cutOutPeople(photo);
      setData((d) => (d.photo === photo ? { ...d, photoCut: cut } : d));
      setStatus({ kind: "ok", msg: "Photo cut out — your faces are used exactly as photographed." });
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? `Couldn't cut out the photo: ${e.message}` : "Couldn't cut out the photo." });
    } finally {
      setCutting(false);
    }
  }

  async function generate() {
    setStatus({ kind: "busy" });
    const template = data.template;
    if (!mode) return;
    try {
      const res = await fetch("/api/cult", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template, mode }) });
      const json = await res.json();
      if (json.status === "ok") {
        const entry = { image: json.image, model: json.model, at: Date.now() };
        setData((d) => (mode === "decor" ? { ...d, decor: { ...d.decor, [template]: entry } } : { ...d, cutouts: { ...d.cutouts, [template]: entry } }));
        setStatus({
          kind: "ok",
          msg:
            mode === "decor"
              ? tpl.kind === "frame"
                ? `Ornaments painted with ${json.model}.`
                : `Flowers painted with ${json.model}; your photo is untouched.`
              : `Artwork generated with ${json.model}.`,
        });
      } else if (json.status === "mock") setStatus({ kind: "error", msg: json.message });
      else setStatus({ kind: "error", msg: json.message || "Generation failed." });
    } catch {
      setStatus({ kind: "error", msg: "Couldn't reach the server. Check it's running and try again." });
    }
  }

  async function download() {
    if (!svgRef.current) return;
    setExporting(true);
    try {
      const blob = await svgToBlob(svgRef.current, { width: tpl.size.w * 2, height: tpl.size.h * 2, type: "png" });
      downloadBlob(blob, `${slug(`${data.p1}-${data.p2}-${tpl.name}`)}.png`);
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : "Export failed" });
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-8">
        <Wordmark />
        {ai && (
          <span className={cx("rounded-full px-2.5 py-1 text-[11px] font-medium", ai.ai ? "bg-ok/10 text-ok" : "bg-haldi/20 text-ink")}>
            {ai.ai ? `AI artwork · ${ai.model}` : "Preview only · no OpenAI key"}
          </span>
        )}
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 sm:px-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
        {/* controls */}
        <section className="min-w-0">
          <h1 className="font-display text-5xl font-black uppercase leading-[0.9] sm:text-6xl">
            Your wedding,
            <br />
            <span className="font-serif text-[1.05em] font-normal normal-case italic text-sindoor">{tpl.section === "classic" ? "as a classic invite." : "as a cult poster."}</span>
          </h1>

          <div className="mt-8">
            <OutputSwitch
              value="poster"
              busy={switching}
              websiteDisabled={hasWebsite(data.template) ? undefined : "Classic invites are poster-only"}
              onChange={async () => {
                if (!hasWebsite(data.template)) return;
                setSwitching(true);
                // carry names, date, venue, tagline and the cut-out photo into the website
                await saveCult(data);
                await posterToWebsite(data, data.template);
                router.push(`/website?template=${POSTER_WEBSITE[data.template]}`);
              }}
            />
          </div>

          <p className="label mt-8">1 · Pick a design</p>
          {(["cult", "classic"] as const).map((section) => (
            <div key={section} className="mb-4">
              <p className="mb-2 font-serif text-[15px] italic text-ink-2">{section === "cult" ? "Cult posters" : "Classic invites"}</p>
              <div className="grid grid-cols-3 items-end gap-3">
                {CULT_TEMPLATES.filter((t) => t.section === section).map((t) => (
                  <button key={t.id} onClick={() => set({ template: t.id })} className="text-left" aria-pressed={data.template === t.id}>
                    <div
                      className={cx("overflow-hidden rounded-sm transition", data.template === t.id ? "ring-2 ring-sindoor ring-offset-2 ring-offset-paper" : "opacity-80 hover:opacity-100")}
                      style={{ aspectRatio: ratio(t.id) }}
                    >
                      {loaded && <CultPoster data={preview} template={t.id} className="block h-full w-full" />}
                    </div>
                    <p className="mt-2 font-serif text-lg leading-none">{t.name}</p>
                    <p className="mt-1 text-[11px] text-mute">{t.inspiredBy}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}

          <p className="label mt-8">2 · Your details</p>
          <div className="grid grid-cols-2 gap-3">
            <input className="field" placeholder="Partner 1" value={data.p1} onChange={(e) => set({ p1: e.target.value })} aria-label="Partner 1" />
            <input className="field" placeholder="Partner 2" value={data.p2} onChange={(e) => set({ p2: e.target.value })} aria-label="Partner 2" />
            <input className="field" type="date" value={data.date} onChange={(e) => set({ date: e.target.value })} aria-label="Wedding date" />
            <input className="field" placeholder="Venue, City" value={data.place} onChange={(e) => set({ place: e.target.value })} aria-label="Venue and city" />
            <input className="field col-span-2" placeholder={tpl.id === "celestial" ? `Invite line · ${tpl.defaultTagline}` : tpl.defaultTagline ? `Tagline · ${tpl.defaultTagline}` : "Tagline (optional)"} value={data.tagline} onChange={(e) => set({ tagline: e.target.value })} aria-label="Tagline" />
            <input
              className="field col-span-2"
              placeholder={
                tpl.id === "celestial"
                  ? "Opening line (optional) · Together with their families"
                  : tpl.id === "polaroid"
                    ? "Heading (optional) · Save the Date"
                    : "Big title (optional) · your names by default, any language: प्यार, শুভ বিবাহ…"
              }
              value={data.title}
              onChange={(e) => set({ title: e.target.value })}
              aria-label="Big title"
            />
          </div>

          <p className="label mt-8">3 · A photo of you two</p>
          <div className="flex items-center gap-3">
            {data.photo ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.photo} alt="Your photo" className="h-16 w-16 rounded object-cover" />
                <button className="btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
                  Replace
                </button>
                <button className="text-[13px] text-sindoor" onClick={() => set({ photo: null, photoCut: null })}>
                  Remove
                </button>
              </>
            ) : (
              <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
                Upload photo
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const ref = await fileToReference(f, "portrait");
                  await applyPhoto(ref.dataUrl);
                } catch (err) {
                  setStatus({ kind: "error", msg: err instanceof Error ? err.message : "Couldn't read that image" });
                }
              }}
            />
          </div>
          <p className="mt-2 text-[12px] text-mute">
            {cutting
              ? "Cutting you out of the photo (on this device)…"
              : tpl.kind === "frame"
                ? "This invite is all ornament and type — your photo isn't used here."
                : tpl.kind === "photo"
                  ? "Your photo becomes the picture, used exactly as it is, with a sticker outline around you. Best: both of you, full length, side by side."
                  : "Optional. Your photo is cut out on this device and used as-is — the AI never redraws your faces. Best: both of you, waist-up, plain background."}
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {needsAi && (
              <button className="btn-primary px-6 py-3" disabled={status.kind === "busy" || cutting || ai?.ai === false} onClick={generate}>
                {status.kind === "busy"
                  ? "Painting… (about 30–60s)"
                  : mode === "decor"
                    ? tpl.kind === "frame"
                      ? hasArt
                        ? "Repaint the ornaments"
                        : "Paint the ornaments with AI"
                      : hasArt
                        ? "Repaint the flowers"
                        : "Paint the flowers with AI"
                    : mode === "scene"
                      ? hasArt
                        ? "New sample photo"
                        : "Generate a sample photo"
                      : hasArt
                        ? `Regenerate ${tpl.name} art`
                        : `Generate ${tpl.name} art`}
              </button>
            )}
            <button className="btn-ghost px-6 py-3" disabled={exporting} onClick={download}>
              {exporting ? "Rendering…" : "Download PNG"}
            </button>
          </div>
          {status.kind === "ok" && <p className="mt-3 text-[13px] text-ok">{status.msg}</p>}
          {status.kind === "error" && <p className="mt-3 text-[13px] text-sindoor">{status.msg}</p>}
          {ai?.ai === false && <p className="mt-3 text-[13px] text-mute">Add OPENAI_API_KEY to .env.local to generate artwork. The layout and your text already work.</p>}
        </section>

        {/* preview */}
        <section className="min-w-0">
          <div className="sticky top-6 mx-auto w-full max-w-[560px]">
            <div className="poster-shadow relative mx-auto overflow-hidden bg-paper-2" style={{ aspectRatio: ratio(data.template), maxHeight: "86vh" }}>
              {loaded && <CultPoster ref={svgRef} data={preview} className="block h-full w-full" />}
              {showingSample && (
                <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white">
                  {tpl.kind === "frame" ? "Sample ornaments — paint your own" : "Sample couple — add your photo"}
                </span>
              )}
              {status.kind === "busy" && (
                <div className="absolute inset-0 grid place-items-center bg-black/30 font-serif text-2xl italic text-white backdrop-blur-[1px]">Painting your poster…</div>
              )}
            </div>
            <p className="mt-3 text-center text-[12px] text-mute">
              {tpl.kind === "frame"
                ? `${tpl.name} · ${hasArt ? "AI ornaments" : "sample ornaments"}, your text typeset on top`
                : tpl.kind === "photo" && data.photo
                  ? `${tpl.name} · your real photo, your text typeset on top`
                  : real
                ? `${tpl.name} · your real photo${hasArt ? " + AI flowers" : ""}, your text typeset on top`
                : hasArt
                  ? `${tpl.name} · AI-drawn couple (no photo given), your text typeset on top`
                  : `${tpl.name} · sample couple shown — add your photo (or generate a fictional couple)`}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
