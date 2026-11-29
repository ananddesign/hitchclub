"use client";

import { useState } from "react";
import { Poster } from "@/components/poster/Poster";
import { DIRECTIONS, TREATMENTS } from "@/lib/directions";
import { buildPrompt, type GenerationRequest } from "@/lib/generation/prompt";
import { previewConcept, sampleProject } from "@/lib/project";
import type { DirectionId, PosterFormat, Treatment } from "@/lib/types";

const FAKE_REF = "data:image/jpeg;base64,AA==";

function promptFor(direction: DirectionId, treatment: Treatment, palette: number, fmt: PosterFormat, refs: boolean) {
  const d = DIRECTIONS.find((x) => x.id === direction)!;
  const req: GenerationRequest = {
    direction,
    treatment,
    brief: { personality: ["romantic"], intensity: 60, lead: "typography", notes: "" },
    palette: d.palettes[palette % d.palettes.length],
    format: fmt,
    references: refs
      ? [
          { role: "mood", dataUrl: FAKE_REF },
          { role: "portrait", dataUrl: FAKE_REF },
        ]
      : [],
    seed: 11,
  };
  return buildPrompt(req).prompt;
}

// Internal QA sheet: every direction x treatment, in any format, plus the exact prompt each would send.
export default function DevPosters() {
  const [fmt, setFmt] = useState<PosterFormat>("poster");
  const [pal, setPal] = useState(0);
  const [prompts, setPrompts] = useState(false);
  const [refs, setRefs] = useState(false);
  return (
    <div className="p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {(["poster", "square", "portrait45", "story"] as PosterFormat[]).map((f) => (
          <button key={f} className="chip" data-on={f === fmt} onClick={() => setFmt(f)}>{f}</button>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <button key={i} className="chip" data-on={i === pal} onClick={() => setPal(i)}>palette {i}</button>
        ))}
        <button className="chip" data-on={prompts} onClick={() => setPrompts(!prompts)}>show prompts</button>
        {prompts && <button className="chip" data-on={refs} onClick={() => setRefs(!refs)}>with identity + style refs</button>}
      </div>
      {DIRECTIONS.map((d) => (
        <div key={d.id} className="mb-8" data-direction={d.id}>
          <h2 className="mb-2 font-serif text-2xl">{d.name}{d.preset && <span className="eyebrow ml-3">OpenAI preset</span>}</h2>
          <div className="grid grid-cols-3 gap-4">
            {TREATMENTS.map((t) => {
              const p = sampleProject(d.id);
              return (
                <div key={t}>
                  <Poster project={p} concept={previewConcept(d.id, t, 11, pal % d.palettes.length)} format={fmt} className="h-auto w-full" />
                  {prompts && (
                    <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded bg-card p-2 font-mono text-[10px] leading-snug" data-prompt={`${d.id}/${t}`}>
                      {promptFor(d.id, t, pal, fmt, refs)}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
