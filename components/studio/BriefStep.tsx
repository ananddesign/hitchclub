"use client";

import { getDirection } from "@/lib/directions";
import type { DesignLead, Personality } from "@/lib/types";
import { ReferenceManager } from "./ReferenceManager";
import { Field, StepIntro, type StepProps } from "./shared";

const PERSONALITIES: Personality[] = ["romantic", "playful", "dramatic", "rebellious", "nostalgic", "minimal"];
const LEADS: { id: DesignLead; label: string; sub: string }[] = [
  { id: "typography", label: "Typography-led", sub: "Your names are the image" },
  { id: "photography", label: "Photography-led", sub: "A portrait of you two leads" },
  { id: "illustration", label: "Illustration-led", sub: "Painted, drawn, printed motifs" },
  { id: "collage", label: "Collage-led", sub: "Layers, cut-outs, ephemera" },
];
const EXAMPLE =
  "Make it feel like a lost 1970s Marathi movie poster, with handmade paper textures, deep red typography, and playful romantic energy.";

export function BriefStep({ project, update, go, onGenerate }: StepProps & { onGenerate: () => void }) {
  const b = project.brief;
  const setBrief = (patch: Partial<typeof b>) => update((p) => ({ ...p, brief: { ...p.brief, ...patch } }));
  const d = getDirection(project.direction);
  const hasConcepts = project.concepts.length > 0;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6">
      <StepIntro
        n="03"
        title={<>Brief the <em className="text-sindoor">studio.</em></>}
        sub={`Direction: ${d.name}. Tell us the feeling — we’ll treat it as art direction, not a form to fill.`}
      />

      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <span className="label">Personality (pick any)</span>
          <div className="flex flex-wrap gap-1.5">
            {PERSONALITIES.map((x) => {
              const on = b.personality.includes(x);
              return (
                <button
                  key={x}
                  className="chip capitalize"
                  data-on={on}
                  onClick={() => setBrief({ personality: on ? b.personality.filter((y) => y !== x) : [...b.personality, x] })}
                >
                  {x}
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            <span className="label">Visual intensity</span>
            <input
              type="range"
              min={0}
              max={100}
              value={b.intensity}
              onChange={(e) => setBrief({ intensity: Number(e.target.value) })}
              className="w-full accent-sindoor"
              aria-label="Visual intensity"
            />
            <div className="mt-1 flex justify-between text-[12px] text-mute">
              <span>Subtle</span>
              <span className="font-mono text-ink-2">{b.intensity}</span>
              <span>Expressive</span>
            </div>
          </div>

          <div className="mt-8">
            <span className="label">Design lead</span>
            <div className="grid grid-cols-2 gap-2">
              {LEADS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setBrief({ lead: l.id })}
                  className={`rounded-lg border p-3 text-left transition ${b.lead === l.id ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink"}`}
                >
                  <span className="block text-[14px] font-medium">{l.label}</span>
                  <span className={`block text-[12px] ${b.lead === l.id ? "text-paper/70" : "text-mute"}`}>{l.sub}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-mute">You’ll still get three distinct concepts; your lead comes first.</p>
          </div>
        </section>

        <section>
          <Field label="Creative brief (optional)">
            <textarea
              className="field min-h-[140px] resize-y font-serif text-[18px] leading-snug"
              value={b.notes}
              placeholder={`“${EXAMPLE}”`}
              onChange={(e) => setBrief({ notes: e.target.value })}
            />
          </Field>
          {!b.notes && (
            <button className="mt-2 text-[12px] text-ink-2 underline decoration-line underline-offset-4 hover:text-ink" onClick={() => setBrief({ notes: EXAMPLE })}>
              Use this example
            </button>
          )}

          <div className="mt-8">
            <span className="label">Images · photos of you & visual references</span>
            <ReferenceManager project={project} update={update} />
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/95 py-4 backdrop-blur">
        <button className="btn-ghost" onClick={() => go("direction")}>← Direction</button>
        <div className="flex flex-wrap gap-2">
          {hasConcepts && (
            <button className="btn-ghost" onClick={() => go("concepts")}>
              Back to my concepts
            </button>
          )}
          <button className="btn-primary" onClick={onGenerate}>
            {hasConcepts ? "Generate new concepts →" : "Generate concepts →"}
          </button>
        </div>
      </div>
    </div>
  );
}
