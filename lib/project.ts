import { DIRECTIONS, getDirection, TREATMENTS } from "./directions";
import { langInfo } from "./languages";
import type {
  CampaignAsset,
  Concept,
  DirectionId,
  EventKind,
  WeddingEvent,
  WeddingProject,
} from "./types";
import { newSeed, uid } from "./util";

export const EVENT_KINDS: { kind: EventKind; label: string }[] = [
  { kind: "haldi", label: "Haldi" },
  { kind: "mehendi", label: "Mehendi" },
  { kind: "sangeet", label: "Sangeet" },
  { kind: "wedding", label: "Wedding" },
  { kind: "reception", label: "Reception" },
  { kind: "custom", label: "Custom" },
];

export function newEvent(kind: EventKind, date = ""): WeddingEvent {
  const label = EVENT_KINDS.find((e) => e.kind === kind)?.label ?? "Event";
  return { id: uid("ev_"), kind, name: kind === "custom" ? "" : label, date, time: "", venue: "" };
}

export function createProject(direction: DirectionId | null = null): WeddingProject {
  const now = Date.now();
  return {
    id: uid("p_"),
    createdAt: now,
    updatedAt: now,
    step: "details",
    couple: { partner1: "", partner2: "" },
    wedding: { date: "", city: "", venue: "", tagline: "" },
    events: [newEvent("wedding")],
    language: { secondary: null, mix: "english" },
    direction,
    brief: { personality: ["romantic"], intensity: 60, lead: "typography", notes: "" },
    references: [],
    concepts: [],
    selectedConceptId: null,
    text: { showTagline: true, showVenue: true, showNative: true },
    campaign: [],
    exports: [],
  };
}

/** A filled-in sample couple used for gallery previews. Clearly fictional. */
export function sampleProject(direction: DirectionId = "bollywood"): WeddingProject {
  const p = createProject(direction);
  p.couple = { partner1: "Meera", partner2: "Kabir", partner1Native: "मीरा", partner2Native: "कबीर" };
  p.wedding = { date: "2027-02-14", city: "Jaipur", venue: "Haveli Rang Mahal", tagline: "A love story in three acts" };
  p.language = { secondary: "hi", mix: "bilingual", nativeTitle: "शादी" };
  p.events = [
    { ...newEvent("haldi", "2027-02-12"), time: "10 AM", venue: "The Courtyard" },
    { ...newEvent("sangeet", "2027-02-13"), time: "8 PM onwards", venue: "Rooftop, Rang Mahal" },
    { ...newEvent("wedding", "2027-02-14"), time: "6 PM", venue: "Haveli Rang Mahal" },
  ];
  return p;
}

export function previewConcept(direction: DirectionId, treatment: Concept["style"]["treatment"], seed = 7, paletteIndex = 0): Concept {
  const d = getDirection(direction);
  return {
    id: `preview_${direction}_${treatment}`,
    title: d.concepts[treatment].title,
    description: d.concepts[treatment].description,
    style: { direction, treatment, seed, paletteIndex, fontPairing: 0, intensity: 65, photoTreatment: DEFAULT_PHOTO_FX[direction] },
    art: { kind: "mock" },
    status: "ready",
    createdAt: 0,
  };
}

export const DEFAULT_PHOTO_FX: Record<DirectionId, Concept["style"]["photoTreatment"]> = {
  bollywood: "duotone",
  "indie-gig": "halftone",
  "desi-archive": "duotone",
  newspaper: "halftone",
  y2k: "colour",
  "art-school": "bw",
  goddess: "colour",
  "retro-bollywood": "duotone",
  "cult-icon": "bw",
};

/** Order concepts so the couple's preferred lead comes first. */
export function conceptOrder(lead: WeddingProject["brief"]["lead"]) {
  const first = lead === "typography" ? "type" : lead === "photography" ? "portrait" : "collage";
  return [first, ...TREATMENTS.filter((t) => t !== first)] as typeof TREATMENTS;
}

export function makeConcepts(project: WeddingProject): Concept[] {
  const d = getDirection(project.direction);
  const intensity = project.brief.intensity;
  return conceptOrder(project.brief.lead).map((treatment, i) => ({
    id: uid("c_"),
    title: d.concepts[treatment].title,
    description: d.concepts[treatment].description,
    style: {
      direction: d.id,
      treatment,
      seed: newSeed(),
      paletteIndex: i % d.palettes.length,
      fontPairing: i === 2 ? 1 : 0,
      intensity,
      photoTreatment: DEFAULT_PHOTO_FX[d.id],
    },
    art: { kind: "none" },
    status: "pending",
    createdAt: Date.now(),
  }));
}

const KIND_ORDER: EventKind[] = ["haldi", "mehendi", "sangeet", "custom", "wedding", "reception"];

/** Chronological, falling back to the conventional order of functions for undated events. */
export function sortedEvents(events: WeddingEvent[]) {
  return [...events].sort((a, b) => (a.date && b.date && a.date !== b.date ? a.date.localeCompare(b.date) : KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind)));
}

/** Only events the couple actually configured become campaign assets. */
export function buildCampaign(project: WeddingProject): CampaignAsset[] {
  const assets: CampaignAsset[] = [
    { id: "main", kind: "main", label: "Main wedding poster", format: "poster" },
    { id: "std", kind: "save-the-date", label: "Save the date", format: "square" },
  ];
  for (const ev of sortedEvents(project.events)) {
    if (!ev.name.trim()) continue;
    assets.push({ id: `ev_${ev.id}`, kind: "event", label: `${ev.name} poster`, format: "poster", eventId: ev.id });
  }
  assets.push(
    { id: "wa", kind: "whatsapp", label: "WhatsApp invitation", format: "portrait45" },
    { id: "story", kind: "story", label: "Instagram Story", format: "story" },
    { id: "thanks", kind: "thank-you", label: "Thank-you poster", format: "portrait45" },
  );
  return assets;
}

export function displayNames(p: WeddingProject) {
  return {
    a: p.couple.partner1.trim() || "Partner One",
    b: p.couple.partner2.trim() || "Partner Two",
  };
}

export function nativeTitle(p: WeddingProject) {
  if (!p.language.secondary) return "";
  return p.language.nativeTitle ?? langInfo(p.language.secondary).weddingWord;
}

export function detailsComplete(p: WeddingProject) {
  return Boolean(p.couple.partner1.trim() && p.couple.partner2.trim() && p.wedding.date);
}

export const STEPS: { id: WeddingProject["step"]; label: string }[] = [
  { id: "details", label: "Details" },
  { id: "direction", label: "Direction" },
  { id: "brief", label: "Brief" },
  { id: "concepts", label: "Concepts" },
  { id: "editor", label: "Editor" },
  { id: "campaign", label: "Campaign" },
];

export { DIRECTIONS };
