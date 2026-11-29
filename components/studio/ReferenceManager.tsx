"use client";

import { useRef, useState } from "react";
import { fileToReference, MAX_REFERENCES } from "@/lib/references";
import type { ReferenceImage, ReferenceRole, WeddingProject } from "@/lib/types";
import { cx } from "@/lib/util";

/**
 * Upload, preview, retag, replace and remove reference images. Images are stored
 * on the project as downscaled data URLs — the same bytes are sent to the provider.
 */
export function ReferenceManager({ project, update, compact = false }: { project: WeddingProject; update: (fn: (p: WeddingProject) => WeddingProject) => void; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replacing, setReplacing] = useState<string | null>(null);
  const [role, setRole] = useState<ReferenceRole>("portrait");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const refs = project.references;

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    const room = MAX_REFERENCES - refs.length;
    const list = [...files].slice(0, room);
    const out: ReferenceImage[] = [];
    for (const f of list) {
      try {
        out.push(await fileToReference(f, role));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't read an image");
      }
    }
    if (files.length > room) setError(`Up to ${MAX_REFERENCES} references per project.`);
    update((p) => ({ ...p, references: [...p.references, ...out] }));
    setBusy(false);
  }

  async function replace(id: string, files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    const old = refs.find((r) => r.id === id);
    try {
      const next = await fileToReference(f, old?.role ?? "mood");
      update((p) => ({ ...p, references: p.references.map((r) => (r.id === id ? { ...next, id } : r)) }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that image");
    }
    setReplacing(null);
  }

  return (
    <div>
      <div className={cx("flex flex-wrap items-center gap-2", compact ? "mb-3" : "mb-4")}>
        <span className="text-[13px] text-ink-2">Uploading as</span>
        <button className="chip" data-on={role === "portrait"} onClick={() => setRole("portrait")}>
          Photo of us
        </button>
        <button className="chip" data-on={role === "mood"} onClick={() => setRole("mood")}>
          Mood reference
        </button>
      </div>
      <div
        className={cx("grid gap-2", compact ? "grid-cols-3" : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-5")}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.files);
        }}
      >
        {refs.map((r) => (
          <figure key={r.id} className="group relative overflow-hidden rounded-md border border-line bg-paper-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.dataUrl} alt={r.name} className="aspect-square w-full object-cover" />
            <button
              className={cx("absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium", r.role === "portrait" ? "bg-sindoor text-white" : "bg-ink/80 text-paper")}
              onClick={() => update((p) => ({ ...p, references: p.references.map((x) => (x.id === r.id ? { ...x, role: x.role === "portrait" ? "mood" : "portrait" } : x)) }))}
              title="Toggle role"
            >
              {r.role === "portrait" ? "Us" : "Mood"}
            </button>
            {r.palette && r.role === "mood" && (
              <div className="absolute bottom-8 left-1.5 flex">
                {r.palette.slice(0, 4).map((c) => (
                  <span key={c} className="-ml-0.5 h-2.5 w-2.5 rounded-full border border-white/70 first:ml-0" style={{ background: c }} />
                ))}
              </div>
            )}
            <figcaption className="flex items-center justify-between gap-1 bg-card/95 px-1.5 py-1 text-[11px]">
              <button
                className="text-ink-2 hover:text-ink"
                onClick={() => {
                  setReplacing(r.id);
                  replaceInput.current?.click();
                }}
              >
                Replace
              </button>
              <button className="text-sindoor hover:underline" onClick={() => update((p) => ({ ...p, references: p.references.filter((x) => x.id !== r.id) }))}>
                Remove
              </button>
            </figcaption>
          </figure>
        ))}
        {refs.length < MAX_REFERENCES && (
          <button
            onClick={() => input.current?.click()}
            className="grid aspect-square place-items-center rounded-md border border-dashed border-ink/30 bg-card text-center text-[12px] text-ink-2 transition hover:border-ink hover:text-ink"
          >
            <span>
              <span className="block font-serif text-3xl leading-none">+</span>
              {busy ? "Reading…" : "Add images"}
              <span className="mt-0.5 block text-[10px] text-mute">or drop here</span>
            </span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
      <input ref={replaceInput} type="file" accept="image/*" hidden onChange={(e) => (replacing && replace(replacing, e.target.files), (e.target.value = ""))} />
      {error && <p className="mt-2 text-[12px] text-sindoor">{error}</p>}
      {!compact && (
        <p className="mt-3 text-[12px] text-mute">
          <b className="font-medium text-ink-2">Photos of you</b> go into the portrait concepts (treated as duotone, halftone, sepia…). <b className="font-medium text-ink-2">Mood references</b> steer palette and texture. With an AI provider connected, all images are sent as image inputs.
        </p>
      )}
    </div>
  );
}
