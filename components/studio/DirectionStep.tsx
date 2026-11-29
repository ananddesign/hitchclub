"use client";

import { Poster } from "@/components/poster/Poster";
import { DIRECTIONS } from "@/lib/directions";
import { previewConcept } from "@/lib/project";
import { cx } from "@/lib/util";
import { PosterBox, StepIntro, type StepProps } from "./shared";

export function DirectionStep({ project, update, go }: StepProps) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepIntro n="02" title={<>Choose a <em className="text-sindoor">direction.</em></>} sub="Each one is a different visual language — lettering, print process, composition. Previews already use your names." />
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        {DIRECTIONS.map((d, i) => {
          const on = project.direction === d.id;
          return (
            <button
              key={d.id}
              onClick={() => update((p) => ({ ...p, direction: d.id }))}
              className={cx("group text-left outline-none", on && "")}
              aria-pressed={on}
            >
              <div className={cx("relative rounded-sm p-2 transition", on ? "bg-ink" : "bg-transparent group-hover:bg-paper-2")}>
                <div className="grid grid-cols-[1.4fr_1fr] gap-2">
                  <PosterBox>
                    <Poster project={project} concept={previewConcept(d.id, "type", 40 + i)} className="block h-full w-full" />
                  </PosterBox>
                  <div className="grid gap-2">
                    <PosterBox>
                      <Poster project={project} concept={previewConcept(d.id, "portrait", 50 + i, 1)} className="block h-full w-full" />
                    </PosterBox>
                    <PosterBox>
                      <Poster project={project} concept={previewConcept(d.id, "collage", 60 + i, 2)} className="block h-full w-full" />
                    </PosterBox>
                  </div>
                </div>
                {on && <span className="absolute right-4 top-4 rounded-full bg-sindoor px-2.5 py-1 text-[11px] font-medium text-white">Selected</span>}
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <h3 className="font-serif text-3xl">{d.name}</h3>
                <span className="eyebrow">{d.era}</span>
              </div>
              <p className="mt-1.5 max-w-md text-[15px] text-ink-2">{d.description}</p>
            </button>
          );
        })}
      </div>
      <div className="sticky bottom-0 mt-10 flex items-center justify-between border-t border-line bg-paper/95 py-4 backdrop-blur">
        <button className="btn-ghost" onClick={() => go("details")}>← Details</button>
        <button className="btn-primary" disabled={!project.direction} onClick={() => go("brief")}>
          Continue to brief →
        </button>
      </div>
    </div>
  );
}
