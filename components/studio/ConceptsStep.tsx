"use client";

import { Poster } from "@/components/poster/Poster";
import { getDirection } from "@/lib/directions";
import type { ProviderInfo } from "@/lib/generation/prompt";
import type { Concept } from "@/lib/types";
import { cx } from "@/lib/util";
import { PosterBox, ProviderBadge, StepIntro, type StepProps } from "./shared";

export function ArtLabel({ concept }: { concept: Concept }) {
  if (concept.art.kind === "ai") return <span className="text-[11px] text-ok">AI artwork · {concept.art.provider}</span>;
  if (concept.art.kind === "mock") return <span className="text-[11px] text-ink-2">Mock artwork · procedural</span>;
  return null;
}

export function ConceptsStep({
  project,
  go,
  info,
  onVariation,
  onRetry,
  onSelect,
}: StepProps & { info: ProviderInfo | null; onVariation: (id: string) => void; onRetry: (id: string) => void; onSelect: (id: string) => void }) {
  const d = getDirection(project.direction);
  const treatmentLabel = { type: "Typography-led", portrait: "Portrait-led", collage: "Collage-led" } as const;
  const busy = project.concepts.some((c) => c.status === "pending");

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepIntro n="04" title={<>Three <em className="text-sindoor">concepts.</em></>} sub={`${d.name}, explored three ways. Compare side by side, ask for another take on any of them, then pick one to refine.`} />
        <div className="mb-8">
          <ProviderBadge info={info} />
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {project.concepts.map((c, i) => (
          <article key={c.id} className={cx("flex flex-col", project.selectedConceptId === c.id && "")}>
            <PosterBox className={cx("poster-shadow bg-paper-2", project.selectedConceptId === c.id && "ring-2 ring-sindoor ring-offset-4 ring-offset-paper")}>
              {c.status === "ready" && <Poster project={project} concept={c} className="block h-full w-full" />}
              {c.status === "pending" && (
                <div className="shimmer grid h-full w-full place-items-center">
                  <div className="text-center">
                    <p className="font-serif text-2xl italic">Composing…</p>
                    <p className="mt-1 text-[12px] text-mute">{info?.provider === "mock" || !info ? "Drawing procedural artwork" : `Painting with ${info.provider}`}</p>
                  </div>
                </div>
              )}
              {c.status === "error" && (
                <div className="grid h-full w-full place-items-center bg-card p-6 text-center">
                  <div>
                    <p className="font-serif text-2xl">The artwork didn’t come through.</p>
                    <p className="mt-2 break-words text-[13px] text-sindoor">{c.error}</p>
                    <p className="mt-2 text-[12px] text-mute">Your brief and references are safe.</p>
                    <button className="btn-primary btn-sm mt-4" onClick={() => onRetry(c.id)}>
                      Retry
                    </button>
                  </div>
                </div>
              )}
            </PosterBox>
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <p className="eyebrow">Concept {i + 1} · {treatmentLabel[c.style.treatment]}</p>
              <ArtLabel concept={c} />
            </div>
            <h2 className="mt-1 font-serif text-3xl">{c.title}</h2>
            <p className="mt-1.5 flex-1 text-[15px] text-ink-2">{c.description}</p>
            <div className="mt-4 flex gap-2">
              <button className="btn-primary flex-1" disabled={c.status !== "ready"} onClick={() => onSelect(c.id)}>
                Select & edit
              </button>
              <button className="btn-ghost" disabled={c.status === "pending"} onClick={() => onVariation(c.id)} title="Same concept, new palette, arrangement and artwork">
                ↻ Variation
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <button className="btn-ghost" onClick={() => go("brief")}>← Adjust brief</button>
        <p className="text-sm text-mute">{busy ? "Generating…" : "Names, dates and venues are live text — always exactly as you typed them."}</p>
      </div>
    </div>
  );
}
