"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { PreviewPoster } from "@/components/poster/PreviewPoster";
import { StartButton } from "@/components/studio/StartButton";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { DIRECTIONS, TREATMENTS } from "@/lib/directions";
import type { PosterFormat } from "@/lib/types";

export default function ExploreDirection() {
  const { direction } = useParams<{ direction: string }>();
  const d = DIRECTIONS.find((x) => x.id === direction);
  const [palette, setPalette] = useState(0);
  const [format, setFormat] = useState<PosterFormat>("poster");
  if (!d) notFound();
  const idx = DIRECTIONS.indexOf(d);
  const next = DIRECTIONS[(idx + 1) % DIRECTIONS.length];

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-8">
        <Link href="/#gallery" className="text-sm text-mute hover:text-ink">← All directions</Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="eyebrow mb-3">Direction 0{idx + 1} · {d.era}</p>
            <h1 className="font-serif text-6xl leading-none sm:text-7xl">{d.name}</h1>
            <p className="mt-5 max-w-xl text-lg text-ink-2">{d.description}</p>
          </div>
          <StartButton direction={d.id} className="btn-primary px-6 py-3 text-[15px]">Start with this direction →</StartButton>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-y border-line py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label !mb-0 mr-1">Palette</span>
            {d.palettes.map((p, i) => (
              <button key={p.name} onClick={() => setPalette(i)} className="chip" data-on={i === palette} title={p.name}>
                <span className="flex">
                  {[p.paper, p.accent, p.pop, p.ink].map((c) => (
                    <span key={c} className="-ml-1 h-3.5 w-3.5 rounded-full border border-black/10 first:ml-0" style={{ background: c }} />
                  ))}
                </span>
                {p.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="label !mb-0 mr-1">Format</span>
            {([["poster", "Poster"], ["square", "Square"], ["story", "Story"]] as const).map(([f, l]) => (
              <button key={f} className="chip" data-on={f === format} onClick={() => setFormat(f)}>{l}</button>
            ))}
          </div>
        </div>

        <div className={`mt-10 grid gap-8 ${format === "story" ? "grid-cols-2 sm:grid-cols-3 lg:max-w-4xl" : "sm:grid-cols-3"}`}>
          {TREATMENTS.map((t, i) => (
            <div key={t}>
              <PreviewPoster direction={d.id} treatment={t} palette={palette} format={format} seed={31 + i} className="poster-shadow" />
              <p className="eyebrow mt-5">Concept {i + 1} · {t === "type" ? "Typography-led" : t === "portrait" ? "Portrait-led" : "Collage-led"}</p>
              <h3 className="mt-1 font-serif text-2xl">{d.concepts[t].title}</h3>
              <p className="mt-1 text-[15px] text-ink-2">{d.concepts[t].description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <p className="max-w-md text-sm text-mute">
            Previews use the fictional couple Meera &amp; Kabir and procedural artwork. Add photos of you two in the studio and the portrait concepts use them.
          </p>
          <Link href={`/explore/${next.id}`} className="font-serif text-2xl hover:text-sindoor">Next: {next.name} →</Link>
        </div>
      </section>
    </main>
  );
}
