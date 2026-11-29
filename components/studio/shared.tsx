"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/ui/SiteHeader";
import { fetchProviderInfo } from "@/lib/generation/client";
import type { ProviderInfo } from "@/lib/generation/prompt";
import { STEPS } from "@/lib/project";
import type { SaveState } from "@/lib/store";
import type { StudioStep, WeddingProject } from "@/lib/types";
import { cx } from "@/lib/util";

export interface StepProps {
  project: WeddingProject;
  update: (fn: (p: WeddingProject) => WeddingProject) => void;
  go: (s: StudioStep) => void;
}

export function useProviderInfo() {
  const [info, setInfo] = useState<ProviderInfo | null>(null);
  useEffect(() => {
    fetchProviderInfo().then(setInfo);
  }, []);
  return info;
}

/** Always tells the truth about where artwork comes from. */
export function ProviderBadge({ info, compact = false }: { info: ProviderInfo | null; compact?: boolean }) {
  if (!info) return null;
  if (info.provider === "mock")
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full border border-haldi/60 bg-haldi/15 px-2.5 py-1 text-[11px] font-medium text-ink"
        title="No image provider is configured, so artwork is drawn procedurally in your browser. Set OPENAI_API_KEY or GEMINI_API_KEY to enable AI artwork."
      >
        <span className="h-1.5 w-1.5 rounded-full bg-haldi" />
        {compact ? "Mock mode" : "Mock mode · procedural artwork, no AI provider"}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ok/40 bg-ok/10 px-2.5 py-1 text-[11px] font-medium text-ink">
      <span className="h-1.5 w-1.5 rounded-full bg-ok" />
      AI · {info.provider} {compact ? "" : info.model}
    </span>
  );
}

export function StudioHeader({ project, step, go, saveState }: { project: WeddingProject; step: StudioStep; go: (s: StudioStep) => void; saveState: SaveState }) {
  const idx = STEPS.findIndex((s) => s.id === step);
  const reachable = (i: number) => {
    const s = STEPS[i].id;
    if (s === "details") return true;
    if (!project.couple.partner1 || !project.couple.partner2 || !project.wedding.date) return false;
    if (s === "direction") return true;
    if (!project.direction) return false;
    if (s === "brief") return true;
    if (s === "concepts") return project.concepts.length > 0;
    return !!project.selectedConceptId;
  };
  const title = project.couple.partner1 && project.couple.partner2 ? `${project.couple.partner1} & ${project.couple.partner2}` : "New wedding";
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3 sm:px-6">
        <Wordmark small />
        <span className="hidden h-5 w-px bg-line sm:block" />
        <span className="hidden max-w-[22ch] truncate font-serif text-lg italic sm:block">{title}</span>
        <nav className="ml-auto flex items-center gap-0.5 overflow-x-auto" aria-label="Studio steps">
          {STEPS.map((s, i) => {
            const ok = reachable(i);
            return (
              <button
                key={s.id}
                disabled={!ok}
                onClick={() => go(s.id)}
                className={cx(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] transition",
                  s.id === step ? "bg-ink text-paper" : ok ? "text-ink-2 hover:bg-paper-2" : "text-mute/60",
                )}
              >
                <span className={cx("font-mono text-[10px]", s.id === step ? "text-haldi" : "")}>{i + 1}</span>
                <span className={cx(s.id === step ? "" : "hidden md:inline")}>{s.label}</span>
              </button>
            );
          })}
        </nav>
        <span className="hidden w-16 text-right text-[11px] text-mute lg:block" aria-live="polite">
          {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Not saved!" : ""}
        </span>
        <Link href="/projects" className="hidden text-[13px] text-ink-2 hover:text-ink lg:block">
          Projects
        </Link>
      </div>
      <div className="h-0.5 bg-line">
        <div className="h-full bg-sindoor transition-all" style={{ width: `${((idx + 1) / STEPS.length) * 100}%` }} />
      </div>
    </header>
  );
}

export function StepIntro({ n, title, sub }: { n: string; title: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-8">
      <p className="eyebrow mb-2">Step {n}</p>
      <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{title}</h1>
      {sub && <p className="mt-3 max-w-xl text-ink-2">{sub}</p>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] text-mute">{hint}</span>}
    </label>
  );
}

export function PosterBox({ format = "poster", children, className }: { format?: string; children: React.ReactNode; className?: string }) {
  const ratio = format === "story" ? "9 / 16" : format === "square" ? "1 / 1" : format === "portrait45" ? "4 / 5" : "3 / 4";
  return (
    <div className={cx("relative overflow-hidden", className)} style={{ aspectRatio: ratio }}>
      {children}
    </div>
  );
}
