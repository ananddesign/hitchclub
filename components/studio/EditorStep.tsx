"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Poster } from "@/components/poster/Poster";
import { DIRECTIONS, getDirection } from "@/lib/directions";
import { downloadBlob, slug, svgToBlob } from "@/lib/export";
import type { ProviderInfo } from "@/lib/generation/prompt";
import { langInfo } from "@/lib/languages";
import { DEFAULT_PHOTO_FX } from "@/lib/project";
import { FORMATS, paletteFromReferences, resolvePalette } from "@/lib/poster/content";
import type { Concept, Palette, PosterFormat, PosterStyle } from "@/lib/types";
import { cx, uid } from "@/lib/util";
import { ArtLabel } from "./ConceptsStep";
import { ReferenceManager } from "./ReferenceManager";
import { Field, ProviderBadge, type StepProps } from "./shared";

type Tab = "details" | "direction" | "text" | "colour" | "type" | "images" | "variations";
const TABS: { id: Tab; label: string }[] = [
  { id: "details", label: "Details" },
  { id: "direction", label: "Direction" },
  { id: "text", label: "Text" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "images", label: "Images" },
  { id: "variations", label: "Variations" },
];

export function EditorStep({
  project,
  update,
  go,
  info,
  onVariation,
  onRegenerateArt,
  flush,
}: StepProps & { info: ProviderInfo | null; onVariation: (id: string) => void; onRegenerateArt: (id: string) => void; flush: () => Promise<void> }) {
  const concept = project.concepts.find((c) => c.id === project.selectedConceptId) ?? project.concepts[0];
  const [tab, setTab] = useState<Tab>("details");
  const [format, setFormat] = useState<PosterFormat>("poster");
  const [scale, setScale] = useState(2);
  const [fileType, setFileType] = useState<"png" | "jpeg">("png");
  const [zoom, setZoom] = useState<"fit" | number>("fit");
  const [fit, setFit] = useState(0.5);
  const [exporting, setExporting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { w: W, h: H } = FORMATS[format];

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const pad = 48;
      setFit(Math.min((el.clientWidth - pad) / W, (el.clientHeight - pad) / H));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 4000);
    return () => clearTimeout(t);
  }, [msg]);

  if (!concept) return null;
  const z = zoom === "fit" ? fit : zoom;
  const d = getDirection(concept.style.direction);
  const pal = resolvePalette(concept);

  const setStyle = (patch: Partial<PosterStyle>) =>
    update((p) => ({ ...p, concepts: p.concepts.map((c) => (c.id === concept.id ? { ...c, style: { ...c.style, ...patch } } : c)) }));
  const setText = (patch: Partial<typeof project.text>) => update((p) => ({ ...p, text: { ...p.text, ...patch } }));

  async function doExport() {
    if (!svgRef.current) return;
    setExporting(true);
    try {
      const width = Math.round(W * scale);
      const height = Math.round(H * scale);
      const blob = await svgToBlob(svgRef.current, { width, height, type: fileType, background: pal.paper });
      const name = `${slug(`${project.couple.partner1}-${project.couple.partner2}-${concept.title}-${format}`)}.${fileType === "png" ? "png" : "jpg"}`;
      downloadBlob(blob, name);
      update((p) => ({
        ...p,
        exports: [{ id: uid("x_"), label: `${concept.title} · ${FORMATS[format].label}`, format, fileType, width, height, at: Date.now() }, ...p.exports].slice(0, 30),
      }));
      setMsg(`Exported ${width}×${height} ${fileType.toUpperCase()}`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  const refPalette = paletteFromReferences(project);
  const lang = langInfo(project.language.secondary);

  return (
    <div className="grid min-h-[calc(100vh-58px)] grid-cols-[minmax(0,1fr)] lg:h-[calc(100vh-58px)] lg:grid-cols-[320px_minmax(0,1fr)_300px]">
      {/* LEFT */}
      <aside className="order-2 border-line bg-card lg:order-1 lg:overflow-y-auto lg:border-r">
        <div className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-line bg-card px-3 py-2">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={cx("shrink-0 rounded-full px-3 py-1.5 text-[13px]", tab === t.id ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2")}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="space-y-4 p-4">
          {tab === "details" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Partner 1">
                  <input className="field" value={project.couple.partner1} onChange={(e) => update((p) => ({ ...p, couple: { ...p.couple, partner1: e.target.value } }))} />
                </Field>
                <Field label="Partner 2">
                  <input className="field" value={project.couple.partner2} onChange={(e) => update((p) => ({ ...p, couple: { ...p.couple, partner2: e.target.value } }))} />
                </Field>
              </div>
              <Field label="Wedding date">
                <input type="date" className="field" value={project.wedding.date} onChange={(e) => update((p) => ({ ...p, wedding: { ...p.wedding, date: e.target.value } }))} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="City">
                  <input className="field" value={project.wedding.city} onChange={(e) => update((p) => ({ ...p, wedding: { ...p.wedding, city: e.target.value } }))} />
                </Field>
                <Field label="Venue">
                  <input className="field" value={project.wedding.venue} onChange={(e) => update((p) => ({ ...p, wedding: { ...p.wedding, venue: e.target.value } }))} />
                </Field>
              </div>
              <Field label="Tagline">
                <input className="field" value={project.wedding.tagline ?? ""} onChange={(e) => update((p) => ({ ...p, wedding: { ...p.wedding, tagline: e.target.value } }))} />
              </Field>
              {project.language.secondary && (
                <Field label={`Title word (${lang.label})`}>
                  <input className="field text-lg" value={project.language.nativeTitle ?? ""} onChange={(e) => update((p) => ({ ...p, language: { ...p.language, nativeTitle: e.target.value } }))} />
                </Field>
              )}
              <button className="text-[13px] text-ink-2 underline underline-offset-4 hover:text-ink" onClick={() => go("details")}>
                Edit functions, languages & everything else →
              </button>
            </>
          )}

          {tab === "direction" && (
            <div className="space-y-2">
              <p className="text-[13px] text-ink-2">Switch direction and keep the same composition idea ({concept.style.treatment === "type" ? "typography-led" : concept.style.treatment === "portrait" ? "portrait-led" : "collage-led"}).</p>
              {DIRECTIONS.map((x) => (
                <button
                  key={x.id}
                  onClick={() => {
                    if (x.id === concept.style.direction) return;
                    update((p) => ({
                      ...p,
                      direction: x.id,
                      concepts: p.concepts.map((c) =>
                        c.id === concept.id
                          ? {
                              ...c,
                              title: x.concepts[c.style.treatment].title,
                              description: x.concepts[c.style.treatment].description,
                              style: { ...c.style, direction: x.id, paletteIndex: 0, fontPairing: 0, photoTreatment: DEFAULT_PHOTO_FX[x.id] },
                              art: c.art.kind === "ai" ? { kind: "mock" } : c.art,
                            }
                          : c,
                      ),
                    }));
                    if (info && info.provider !== "mock") setTimeout(() => onRegenerateArt(concept.id), 0);
                  }}
                  className={cx("flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left", x.id === concept.style.direction ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}
                >
                  <span className="font-serif text-lg">{x.name}</span>
                  <span className="flex">
                    {[x.palettes[0].paper, x.palettes[0].accent, x.palettes[0].pop].map((c) => (
                      <span key={c} className="-ml-1 h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: c }} />
                    ))}
                  </span>
                </button>
              ))}
              {info && info.provider !== "mock" && <p className="text-[12px] text-mute">Switching regenerates the artwork for the new direction.</p>}
            </div>
          )}

          {tab === "text" && (
            <>
              <Field label="Kicker line" hint="Small line above or beside the title.">
                <input className="field" value={project.text.kicker ?? ""} placeholder={project.wedding.tagline || "Together with their families"} onChange={(e) => setText({ kicker: e.target.value })} />
              </Field>
              <Field label="Headline override" hint="Replaces the names as the giant title on the main poster.">
                <input className="field" value={project.text.headline ?? ""} placeholder="(uses your names)" onChange={(e) => setText({ headline: e.target.value })} />
              </Field>
              <Field label="Footer / credits">
                <input className="field" value={project.text.footer ?? ""} placeholder={project.wedding.tagline || "e.g. Dress code: dance shoes"} onChange={(e) => setText({ footer: e.target.value })} />
              </Field>
              {(
                [
                  ["showTagline", "Show tagline"],
                  ["showVenue", "Show venue"],
                  ["showNative", `Show ${project.language.secondary ? lang.label : "Indian-language"} text`],
                ] as const
              ).map(([k, l]) => (
                <label key={k} className="flex items-center justify-between text-[14px]">
                  {l}
                  <input type="checkbox" className="h-4 w-4 accent-sindoor" checked={project.text[k]} onChange={(e) => setText({ [k]: e.target.checked })} />
                </label>
              ))}
            </>
          )}

          {tab === "colour" && (
            <>
              <span className="label">{d.name} palettes</span>
              <div className="space-y-1.5">
                {d.palettes.map((p, i) => (
                  <PaletteRow key={p.name} p={p} on={concept.style.paletteIndex === i} onClick={() => setStyle({ paletteIndex: i })} />
                ))}
                {refPalette && <PaletteRow p={refPalette} on={concept.style.paletteIndex === -1 && concept.style.customPalette?.name === refPalette.name} onClick={() => setStyle({ paletteIndex: -1, customPalette: refPalette })} />}
              </div>
              {!refPalette && <p className="text-[12px] text-mute">Add mood references (Images tab) to get a palette sampled from them.</p>}
              <span className="label !mt-6">Fine-tune</span>
              <div className="grid grid-cols-5 gap-2">
                {(["paper", "ink", "accent", "pop", "pop2"] as const).map((k) => (
                  <label key={k} className="text-center text-[10px] uppercase tracking-wider text-mute">
                    <input
                      type="color"
                      value={pal[k]}
                      onChange={(e) => setStyle({ paletteIndex: -1, customPalette: { ...pal, name: "Custom", [k]: e.target.value } })}
                      className="mb-1 h-9 w-full cursor-pointer rounded border border-line bg-transparent"
                    />
                    {k === "pop2" ? "extra" : k}
                  </label>
                ))}
              </div>
            </>
          )}

          {tab === "type" && (
            <div className="space-y-2">
              {d.fonts.map((f, i) => (
                <button
                  key={f.name}
                  onClick={() => setStyle({ fontPairing: i })}
                  className={cx("w-full rounded-md border p-3 text-left", concept.style.fontPairing === i ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink")}
                >
                  <span className="eyebrow">{f.name}</span>
                  <span className="mt-1 block truncate text-3xl leading-tight" style={{ fontFamily: `'${f.title}'`, fontWeight: f.titleWeight }}>
                    {project.couple.partner1 || "Meera"}
                  </span>
                  <span className="block text-[13px]" style={{ fontFamily: `'${f.body}'` }}>
                    {f.title} · {f.names} · {f.body}
                  </span>
                </button>
              ))}
              {project.language.secondary && (
                <p className="pt-2 text-[12px] text-mute">
                  {lang.label} text is set in a {lang.script === "devanagari" ? "Devanagari" : lang.label}-script face chosen for this direction — not every font has these glyphs, so we only use ones that do.
                </p>
              )}
            </div>
          )}

          {tab === "images" && (
            <>
              <ReferenceManager project={project} update={update} compact />
              <span className="label !mt-5">Photo treatment</span>
              <div className="flex flex-wrap gap-1.5">
                {(["duotone", "bw", "halftone", "colour"] as const).map((t) => (
                  <button key={t} className="chip capitalize" data-on={concept.style.photoTreatment === t} onClick={() => setStyle({ photoTreatment: t })}>
                    {t === "bw" ? "Black & white" : t}
                  </button>
                ))}
              </div>
              {!project.references.some((r) => r.role === "portrait") && <p className="text-[12px] text-mute">Upload a “Photo of us” to see it in the portrait and collage compositions.</p>}
            </>
          )}

          {tab === "variations" && (
            <div className="grid grid-cols-2 gap-3">
              {project.concepts.map((c) => (
                <button key={c.id} onClick={() => update((p) => ({ ...p, selectedConceptId: c.id, direction: c.style.direction }))} className="text-left">
                  <div className={cx("aspect-[3/4] overflow-hidden", c.id === concept.id && "ring-2 ring-sindoor ring-offset-2")}>
                    {c.status === "ready" ? <Poster project={project} concept={c} className="block h-full w-full" /> : <div className="shimmer h-full" />}
                  </div>
                  <p className="mt-1.5 truncate text-[12px]">{c.title}</p>
                </button>
              ))}
              <button onClick={() => onVariation(concept.id)} className="grid aspect-[3/4] place-items-center rounded border border-dashed border-ink/30 text-[13px] text-ink-2 hover:border-ink">
                + New variation
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* CENTRE */}
      <section className="order-1 flex h-[72vh] min-w-0 flex-col bg-paper-2 lg:order-2 lg:h-auto lg:min-h-0">
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
          <div className="flex gap-1 overflow-x-auto">
            {(Object.keys(FORMATS) as PosterFormat[]).map((f) => (
              <button key={f} onClick={() => setFormat(f)} className={cx("shrink-0 rounded-full px-2.5 py-1 text-[12px]", f === format ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper")}>
                {FORMATS[f].label} <span className="opacity-60">{FORMATS[f].ratio}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 text-[12px]">
            <button className="h-7 w-7 rounded-full hover:bg-paper" onClick={() => setZoom(Math.max(0.15, z - 0.1))} aria-label="Zoom out">
              −
            </button>
            <span className="w-11 text-center font-mono">{Math.round(z * 100)}%</span>
            <button className="h-7 w-7 rounded-full hover:bg-paper" onClick={() => setZoom(Math.min(2, z + 0.1))} aria-label="Zoom in">
              +
            </button>
            <button className={cx("rounded-full px-2.5 py-1", zoom === "fit" ? "bg-ink text-paper" : "hover:bg-paper")} onClick={() => setZoom("fit")}>
              Fit
            </button>
          </div>
        </div>
        <div ref={stage} className="relative flex-1 overflow-auto">
          <div className="flex min-h-full min-w-full items-center justify-center p-6" style={{ width: zoom === "fit" ? undefined : W * z + 48, height: zoom === "fit" ? undefined : H * z + 48 }}>
            <div className="poster-shadow shrink-0" style={{ width: W * z, height: H * z }}>
              <Poster ref={svgRef} project={project} concept={concept} format={format} className="block h-full w-full" />
            </div>
          </div>
          {concept.status === "pending" && <div className="absolute inset-0 grid place-items-center bg-paper/60 font-serif text-2xl italic backdrop-blur-[1px]">Composing new artwork…</div>}
          {concept.status === "error" && (
            <div className="absolute inset-x-4 top-4 rounded-md border border-sindoor/40 bg-card p-3 text-[13px]">
              <b>Artwork failed:</b> {concept.error} — the poster keeps its previous artwork. <button className="underline" onClick={() => onRegenerateArt(concept.id)}>Retry</button>
            </div>
          )}
        </div>
      </section>

      {/* RIGHT */}
      <aside className="order-3 space-y-6 border-line bg-card p-4 lg:overflow-y-auto lg:border-l">
        <div>
          <div className="flex items-center justify-between">
            <p className="eyebrow">{d.name}</p>
            <ArtLabel concept={concept} />
          </div>
          <h2 className="mt-1 font-serif text-3xl leading-tight">{concept.title}</h2>
          <p className="mt-1.5 text-[14px] text-ink-2">{concept.description}</p>
        </div>

        <div className="space-y-2">
          <span className="label">Regenerate</span>
          <button className="btn-ghost w-full" disabled={concept.status === "pending"} onClick={() => onVariation(concept.id)}>
            ↻ Generate a variation
          </button>
          <button className="btn-ghost w-full" disabled={concept.status === "pending"} onClick={() => onRegenerateArt(concept.id)}>
            New artwork, same layout
          </button>
          <div className="pt-2">
            <span className="label">Intensity</span>
            <input type="range" min={0} max={100} value={concept.style.intensity} onChange={(e) => setStyle({ intensity: Number(e.target.value) })} className="w-full accent-sindoor" aria-label="Intensity" />
          </div>
          <ProviderBadge info={info} compact />
        </div>

        <div className="space-y-3 border-t border-line pt-5">
          <span className="label">Export</span>
          <p className="text-[13px] text-ink-2">
            {FORMATS[format].label} · {Math.round(W * scale)}×{Math.round(H * scale)}px
          </p>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <button key={s} className="chip" data-on={scale === s} onClick={() => setScale(s)}>
                {s}×
              </button>
            ))}
            <span className="w-2" />
            {(["png", "jpeg"] as const).map((t) => (
              <button key={t} className="chip uppercase" data-on={fileType === t} onClick={() => setFileType(t)}>
                {t === "jpeg" ? "JPG" : t}
              </button>
            ))}
          </div>
          <button className="btn-primary w-full" disabled={exporting} onClick={doExport}>
            {exporting ? "Rendering…" : "Export poster"}
          </button>
          <button
            className="btn-ghost w-full"
            onClick={async () => {
              await flush();
              setMsg("Project saved on this device");
            }}
          >
            Save
          </button>
          {msg && <p className="text-[12px] text-ok" role="status">{msg}</p>}
        </div>

        <div className="border-t border-line pt-5">
          <button className="btn-primary w-full bg-sindoor hover:bg-ink" onClick={() => go("campaign")}>
            Extend into a campaign →
          </button>
        </div>

        {project.exports.length > 0 && (
          <div className="border-t border-line pt-5">
            <span className="label">Export history</span>
            <ul className="space-y-1 text-[12px] text-ink-2">
              {project.exports.slice(0, 6).map((x) => (
                <li key={x.id} className="flex justify-between gap-2">
                  <span className="truncate">{x.label}</span>
                  <span className="shrink-0 font-mono text-mute">
                    {x.width}×{x.height}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

function PaletteRow({ p, on, onClick }: { p: Palette; on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cx("flex w-full items-center gap-3 rounded-md border px-2.5 py-2", on ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink")}>
      <span className="flex overflow-hidden rounded">
        {[p.paper, p.accent, p.pop, p.pop2, p.ink].map((c, i) => (
          <span key={i} className="h-6 w-5" style={{ background: c }} />
        ))}
      </span>
      <span className="text-[13px]">{p.name}</span>
    </button>
  );
}

export type { Concept };
