"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Poster } from "@/components/poster/Poster";
import { StartButton } from "@/components/studio/StartButton";
import { PosterBox } from "@/components/studio/shared";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { getDirection } from "@/lib/directions";
import { previewConcept, STEPS } from "@/lib/project";
import { repo } from "@/lib/store";
import type { WeddingProject } from "@/lib/types";

export default function Projects() {
  const [list, setList] = useState<WeddingProject[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    repo.list().then(setList).catch(() => setError("Couldn't open this browser's storage."));
  }, []);

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Saved on this device</p>
            <h1 className="font-serif text-5xl">My projects</h1>
          </div>
          <StartButton className="btn-primary">New wedding project →</StartButton>
        </div>
        {error && <p className="text-sindoor">{error}</p>}
        {list === null && !error && <p className="text-mute">Loading…</p>}
        {list?.length === 0 && (
          <div className="rounded-lg border border-dashed border-line p-12 text-center">
            <p className="font-serif text-3xl">No projects yet.</p>
            <p className="mt-2 text-ink-2">Your first poster is about three minutes away.</p>
            <StartButton className="btn-primary mt-6">Create your wedding poster</StartButton>
          </div>
        )}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {list?.map((p) => {
            const concept = p.concepts.find((c) => c.id === p.selectedConceptId) ?? p.concepts.find((c) => c.status === "ready") ?? previewConcept(p.direction ?? "bollywood", "type", 13);
            const names = p.couple.partner1 && p.couple.partner2 ? `${p.couple.partner1} & ${p.couple.partner2}` : "Untitled wedding";
            return (
              <div key={p.id} className="group">
                <Link href={`/studio/${p.id}`}>
                  <PosterBox className="poster-shadow transition group-hover:-translate-y-1">
                    <Poster project={p} concept={concept} className="block h-full w-full" />
                  </PosterBox>
                </Link>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/studio/${p.id}`} className="font-serif text-2xl hover:text-sindoor">
                      {names}
                    </Link>
                    <p className="text-[12px] text-mute">
                      {p.direction ? getDirection(p.direction).name : "No direction yet"} · {STEPS.find((s) => s.id === p.step)?.label} · {new Date(p.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    className="text-[12px] text-mute hover:text-sindoor"
                    onClick={async () => {
                      if (!confirm(`Delete “${names}”? This can't be undone.`)) return;
                      await repo.remove(p.id);
                      setList((l) => l?.filter((x) => x.id !== p.id) ?? null);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
