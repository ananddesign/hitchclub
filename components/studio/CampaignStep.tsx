"use client";

import { useRef, useState } from "react";
import { Poster } from "@/components/poster/Poster";
import { getDirection } from "@/lib/directions";
import { downloadBlob, slug, svgToBlob } from "@/lib/export";
import { buildCampaign } from "@/lib/project";
import { FORMATS, resolvePalette } from "@/lib/poster/content";
import type { CampaignAsset } from "@/lib/types";
import { uid } from "@/lib/util";
import { PosterBox, StepIntro, type StepProps } from "./shared";

export function CampaignStep({ project, update, go }: StepProps) {
  const concept = project.concepts.find((c) => c.id === project.selectedConceptId);
  const refs = useRef<Record<string, SVGSVGElement | null>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  if (!concept) return null;

  // Always derived from the current events, so removing a function removes its poster.
  const assets = buildCampaign(project);
  const d = getDirection(concept.style.direction);
  const pal = resolvePalette(concept);

  async function exportAsset(a: CampaignAsset) {
    const svg = refs.current[a.id];
    if (!svg) return;
    const { w, h } = FORMATS[a.format];
    const width = w * 2;
    const height = h * 2;
    const blob = await svgToBlob(svg, { width, height, type: "png", background: pal.paper });
    downloadBlob(blob, `${slug(`${project.couple.partner1}-${project.couple.partner2}-${a.label}`)}.png`);
    update((p) => ({ ...p, exports: [{ id: uid("x_"), label: a.label, format: a.format, fileType: "png" as const, width, height, at: Date.now() }, ...p.exports].slice(0, 30) }));
  }

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepIntro
          n="06"
          title={<>The <em className="text-sindoor">campaign.</em></>}
          sub={`“${concept.title}” in ${d.name}, recomposed for every function you added and every place you’ll share it. ${assets.length} assets.`}
        />
        <div className="mb-8 flex gap-2">
          <button className="btn-ghost" onClick={() => go("editor")}>← Editor</button>
          <button
            className="btn-primary"
            disabled={!!busy}
            onClick={async () => {
              setMsg(null);
              for (const a of assets) {
                setBusy(a.id);
                try {
                  await exportAsset(a);
                } catch {
                  setMsg(`Couldn't export ${a.label}`);
                }
                await new Promise((r) => setTimeout(r, 350));
              }
              setBusy(null);
              setMsg(`Downloaded ${assets.length} files`);
            }}
          >
            {busy ? "Exporting…" : "Download all (PNG)"}
          </button>
        </div>
      </div>
      {msg && <p className="mb-6 text-sm text-ok">{msg}</p>}

      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4">
        {assets.map((a) => (
          <figure key={a.id} className="mb-8 break-inside-avoid">
            <PosterBox format={a.format} className="poster-shadow">
              <Poster ref={(el) => void (refs.current[a.id] = el)} project={project} concept={concept} format={a.format} asset={a} className="block h-full w-full" />
            </PosterBox>
            <figcaption className="mt-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-serif text-xl leading-tight">{a.label}</p>
                <p className="text-[12px] text-mute">
                  {FORMATS[a.format].label} · {FORMATS[a.format].ratio}
                </p>
              </div>
              <button className="btn-ghost btn-sm" disabled={busy === a.id} onClick={() => exportAsset(a).catch(() => setMsg(`Couldn't export ${a.label}`))}>
                {busy === a.id ? "…" : "PNG ↓"}
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-[13px] text-mute">
        Only functions you’ve configured get a poster — add or remove them in Details. Every asset shares the concept’s palette, lettering and artwork, but each format has its own composition.
      </p>
    </div>
  );
}
