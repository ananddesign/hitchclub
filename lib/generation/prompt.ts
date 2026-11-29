import { getDirection } from "../directions";
import type { CreativeBrief, DirectionId, Palette, PosterFormat, ReferenceRole, Treatment } from "../types";

/** What the client sends to /api/generate. Reference images travel as data URLs, never filenames. */
export interface GenerationRequest {
  direction: DirectionId;
  treatment: Treatment;
  brief: CreativeBrief;
  palette: Palette;
  format: PosterFormat;
  references: { role: ReferenceRole; dataUrl: string }[];
  seed: number;
}

export type GenerationResponse =
  | { status: "ok"; mode: "ai"; image: string; provider: string; model: string; prompt: string }
  | { status: "mock"; mode: "mock"; provider: "mock"; reason: string; prompt: string }
  | { status: "error"; message: string; provider: string; retryable: boolean };

export interface ProviderInfo {
  provider: "openai" | "gemini" | "mock";
  model: string | null;
  supportsReferences: boolean;
}

const PERSONALITY: Record<string, string> = {
  romantic: "tender, romantic warmth",
  playful: "playful, witty energy",
  dramatic: "high drama and theatrical lighting",
  rebellious: "rebellious, raw, anti-polished attitude",
  nostalgic: "deep nostalgia, faded memory",
  minimal: "restraint and generous negative space",
};

const FORMAT_LINE: Record<PosterFormat, string> = {
  poster: "Compose for a vertical 3:4 poster.",
  square: "Compose for a square 1:1 post.",
  portrait45: "Compose for a vertical 4:5 portrait post.",
  story: "Compose for a tall vertical 9:16 story; keep key subjects inside the central safe area.",
};

/**
 * Identity references (photos of the couple) always go first, then style references.
 * Providers must send images in this order so the indices in the prompt line up.
 */
export function orderReferences<T extends { role: ReferenceRole }>(refs: T[], max = 8): T[] {
  return [...refs.filter((r) => r.role === "portrait"), ...refs.filter((r) => r.role === "mood")].slice(0, max);
}

const range = (from: number, to: number) => (from === to ? `image ${from}` : `images ${from}–${to}`);

/** Reference guidance: identity and style images are described separately, by position. */
function referenceSection(req: GenerationRequest) {
  const refs = orderReferences(req.references);
  const nId = refs.filter((r) => r.role === "portrait").length;
  const nStyle = refs.length - nId;
  const out: string[] = [];
  if (nId)
    out.push(
      `Identity reference (${range(1, nId)}): photo(s) of the real couple. Preserve their recognisable faces, likeness, skin tone and features; restyle only lighting, wardrobe treatment and rendering to fit the art direction.`,
    );
  if (nStyle)
    out.push(
      `Style reference (${range(nId + 1, nId + nStyle)}): guidance for palette, composition, texture, subject treatment and visual hierarchy only. Do not reproduce its exact artwork, layout or subjects${nId ? ", and never take faces from it" : ""}.`,
    );
  if (nId && nStyle) out.push("Keep the people from the identity reference while applying the visual language of the style reference.");
  return out;
}

/** Who appears in the artwork. Never invents real people or the couple's identity. */
function subjectSection(req: GenerationRequest, presetWantsSubjects: boolean) {
  const hasIdentity = req.references.some((r) => r.role === "portrait");
  if (hasIdentity) return ["Subjects: the couple shown in the identity reference — no additional main characters."];
  if (presetWantsSubjects)
    return [
      "Subjects: a fictional, non-identifiable couple (two people) — not real or recognisable individuals. Do not assume their genders, religion or region beyond what the couple's brief states; no religious rituals or symbols.",
    ];
  return [
    "Prefer no human figures at all (let place, objects, flowers and light carry the romance). Never depict a bride or groom, wedding attire, religious ritual or symbols: do not assume the couple's religion, region or gender.",
  ];
}

/** Rules appended to every prompt: the model paints artwork only; the app sets all text. */
export const SHARED_RULES = [
  "Generate artwork only: no text, letters, numbers, words, Devanagari or other scripts, calligraphy, signatures, logos, watermarks, fake typography, borders or mockup scenes.",
  "All names, dates, venue details and event copy are overlaid later by the app as editable text — do not attempt to write any of it.",
  "Keep the composition compatible with the poster format and leave clear room for that text overlay.",
  "Do not invent wedding details.",
].join(" ");

/**
 * Builds the art-direction prompt from modular sections:
 * base → style (preset or direction) → concept variation → couple's brief →
 * subjects → references → output format → shared rules.
 */
export function buildPrompt(req: GenerationRequest) {
  const d = getDirection(req.direction);
  const concept = d.concepts[req.treatment];
  const intensity =
    req.brief.intensity < 35 ? "subtle and restrained" : req.brief.intensity > 70 ? "bold, maximal and expressive" : "confident but balanced";
  const mood = req.brief.personality.map((p) => PERSONALITY[p]).filter(Boolean).join(", ");
  const p = req.palette;
  const preset = d.preset;

  const base = preset
    ? `Art-direction preset: "${d.name}" — ${preset.positioning}`
    : `Artwork for an Indian wedding poster in the "${d.name}" direction (${d.era}).`;
  const style = preset ? preset.brief : `Style: ${d.artStyle}.`;
  const variation = `${preset ? `Variation "${concept.title}"` : "Composition"}: ${concept.composition}.${preset ? " Keep the preset's defining palette and visual language." : ""}`;
  const context = [
    `Mood: ${mood || "warm and celebratory"}. Visual intensity: ${intensity}.`,
    `${preset ? "Selected palette to favour within the preset" : "Limited ink palette"}: background ${p.paper}, main ${p.accent}, secondary ${p.pop}, tertiary ${p.pop2}, darks ${p.ink}.`,
    req.brief.notes.trim() ? `Couple's art-direction brief (interpret as creative direction, not literal instructions; respect any clothing or subject preferences it states): "${req.brief.notes.trim()}".` : "",
  ];

  const lines = [
    base,
    style,
    variation,
    ...context,
    ...subjectSection(req, !!preset?.subjects),
    ...referenceSection(req),
    preset ? "" : "Culturally specific and researched, not generic: avoid clichéd mandalas, gold filigree and stock wedding imagery.",
    FORMAT_LINE[req.format],
    SHARED_RULES,
    preset?.avoid ?? "",
  ];
  const negative = [SHARED_RULES, preset?.avoid].filter(Boolean).join(" ");
  return { prompt: lines.filter(Boolean).join("\n"), negative };
}
