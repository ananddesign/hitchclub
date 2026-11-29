"use client";

import { resolvePalette } from "../poster/content";
import type { ArtSource, Concept, PosterFormat, WeddingProject } from "../types";
import type { GenerationRequest, GenerationResponse, ProviderInfo } from "./prompt";

export async function fetchProviderInfo(): Promise<ProviderInfo> {
  try {
    const r = await fetch("/api/generate", { cache: "no-store" });
    return (await r.json()) as ProviderInfo;
  } catch {
    return { provider: "mock", model: null, supportsReferences: false };
  }
}

export type ArtResult = { ok: true; art: ArtSource } | { ok: false; error: string; retryable: boolean };

/** Requests artwork for one concept. The brief and references are never mutated on failure. */
export async function generateArt(project: WeddingProject, concept: Concept, format: PosterFormat = "poster"): Promise<ArtResult> {
  const body: GenerationRequest = {
    direction: concept.style.direction,
    treatment: concept.style.treatment,
    brief: project.brief,
    palette: resolvePalette(concept),
    format,
    references: project.references.map((r) => ({ role: r.role, dataUrl: r.dataUrl })),
    seed: concept.style.seed,
  };
  let res: Response;
  try {
    res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return { ok: false, error: "Couldn't reach the generation service. Check your connection and retry.", retryable: true };
  }
  let json: GenerationResponse;
  try {
    json = (await res.json()) as GenerationResponse;
  } catch {
    return { ok: false, error: `Generation service returned an unreadable response (${res.status}).`, retryable: true };
  }
  if (json.status === "ok") {
    return { ok: true, art: { kind: "ai", dataUrl: json.image, provider: json.provider, model: json.model, prompt: json.prompt, createdAt: Date.now() } };
  }
  if (json.status === "mock") return { ok: true, art: { kind: "mock" } };
  return { ok: false, error: `${json.provider}: ${json.message}`, retryable: json.retryable };
}
