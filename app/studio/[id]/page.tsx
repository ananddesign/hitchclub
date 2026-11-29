"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback } from "react";
import { BriefStep } from "@/components/studio/BriefStep";
import { CampaignStep } from "@/components/studio/CampaignStep";
import { ConceptsStep } from "@/components/studio/ConceptsStep";
import { DetailsStep } from "@/components/studio/DetailsStep";
import { DirectionStep } from "@/components/studio/DirectionStep";
import { EditorStep } from "@/components/studio/EditorStep";
import { StudioHeader, useProviderInfo } from "@/components/studio/shared";
import { getDirection } from "@/lib/directions";
import { generateArt } from "@/lib/generation/client";
import { makeConcepts } from "@/lib/project";
import { useProject } from "@/lib/store";
import type { Concept, StudioStep, WeddingProject } from "@/lib/types";
import { newSeed } from "@/lib/util";

const MIN_FEEDBACK_MS = 600;

export default function Studio() {
  const { id } = useParams<{ id: string }>();
  const { project, missing, update, saveState, flush } = useProject(id);
  const info = useProviderInfo();

  const go = useCallback(
    (step: StudioStep) => {
      update((p) => ({ ...p, step }));
      window.scrollTo({ top: 0 });
    },
    [update],
  );

  const patchConcept = useCallback(
    (cid: string, patch: Partial<Concept>) => update((p) => ({ ...p, concepts: p.concepts.map((c) => (c.id === cid ? { ...c, ...patch } : c)) })),
    [update],
  );

  /** Requests artwork for each concept independently; failures stay local to that concept. */
  const runArt = useCallback(
    async (snapshot: WeddingProject, concepts: Concept[]) => {
      await Promise.all(
        concepts.map(async (c) => {
          const [res] = await Promise.all([generateArt(snapshot, c), new Promise((r) => setTimeout(r, MIN_FEEDBACK_MS))]);
          if (res.ok) patchConcept(c.id, { art: res.art, status: "ready", error: undefined });
          else patchConcept(c.id, { status: "error", error: res.error });
        }),
      );
    },
    [patchConcept],
  );

  if (missing)
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <p className="font-serif text-4xl">This project isn’t on this device.</p>
          <p className="mt-2 text-ink-2">Projects are saved in this browser’s storage.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href="/projects" className="btn-ghost">My projects</Link>
            <Link href="/studio/new" className="btn-primary">Start a new one</Link>
          </div>
        </div>
      </div>
    );
  if (!project) return <div className="grid min-h-screen place-items-center font-serif text-2xl italic text-mute">Opening studio…</div>;

  let step = project.step;
  if ((step === "editor" || step === "campaign") && !project.selectedConceptId) step = project.concepts.length ? "concepts" : "brief";
  if (step === "concepts" && !project.concepts.length) step = "brief";

  const generateConcepts = () => {
    const concepts = makeConcepts(project);
    const snapshot = { ...project, concepts, selectedConceptId: null, step: "concepts" as const };
    update(() => snapshot);
    window.scrollTo({ top: 0 });
    runArt(snapshot, concepts);
  };

  const variation = (cid: string) => {
    const c = project.concepts.find((x) => x.id === cid);
    if (!c) return;
    const d = getDirection(c.style.direction);
    const next: Concept = {
      ...c,
      status: "pending",
      error: undefined,
      style: {
        ...c.style,
        seed: newSeed(),
        paletteIndex: c.style.paletteIndex < 0 ? 0 : (c.style.paletteIndex + 1) % d.palettes.length,
        customPalette: undefined,
        fontPairing: (c.style.fontPairing + 1) % d.fonts.length,
      },
    };
    patchConcept(cid, next);
    runArt({ ...project, concepts: project.concepts.map((x) => (x.id === cid ? next : x)) }, [next]);
  };

  const regenerateArt = (cid: string) => {
    const c = project.concepts.find((x) => x.id === cid);
    if (!c) return;
    // In mock mode a new seed redraws the procedural artwork; with a provider it requests a fresh image.
    const next: Concept = { ...c, status: "pending", error: undefined, style: { ...c.style, seed: info?.provider === "mock" ? newSeed() : c.style.seed } };
    patchConcept(cid, next);
    runArt(project, [next]);
  };

  const props = { project, update, go };

  return (
    <div className="min-h-screen">
      <StudioHeader project={project} step={step} go={go} saveState={saveState} />
      {step === "details" && <DetailsStep {...props} />}
      {step === "direction" && <DirectionStep {...props} />}
      {step === "brief" && <BriefStep {...props} onGenerate={generateConcepts} />}
      {step === "concepts" && (
        <ConceptsStep
          {...props}
          info={info}
          onVariation={variation}
          onRetry={regenerateArt}
          onSelect={(cid) => {
            update((p) => ({ ...p, selectedConceptId: cid, step: "editor" }));
            window.scrollTo({ top: 0 });
          }}
        />
      )}
      {step === "editor" && <EditorStep {...props} info={info} onVariation={variation} onRegenerateArt={regenerateArt} flush={flush} />}
      {step === "campaign" && <CampaignStep {...props} />}
    </div>
  );
}
