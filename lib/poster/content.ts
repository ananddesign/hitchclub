import { getDirection } from "../directions";
import { langInfo, nativeFont, nativeWeight } from "../languages";
import { displayNames, nativeTitle, sortedEvents } from "../project";
import type { CampaignAsset, Concept, Palette, PosterFormat, WeddingEvent, WeddingProject } from "../types";
import { fmtDate } from "../util";

export const FORMATS: Record<PosterFormat, { w: number; h: number; label: string; ratio: string }> = {
  poster: { w: 900, h: 1200, label: "Poster", ratio: "3:4" },
  square: { w: 1080, h: 1080, label: "Square post", ratio: "1:1" },
  portrait45: { w: 1080, h: 1350, label: "Portrait / WhatsApp", ratio: "4:5" },
  story: { w: 1080, h: 1920, label: "Story", ratio: "9:16" },
};

/**
 * Everything a layout may print. All of it comes from the couple's own input:
 * the renderer never invents names, dates or venues, and generated artwork
 * never carries text.
 */
export interface PosterContent {
  a: string;
  b: string;
  amp: string;
  kicker: string;
  /** Overrides the names as the giant title on event / save-the-date / thank-you assets. */
  feature: string | null;
  headline: string | null;
  dateLong: string;
  dateShort: string;
  dateDots: string;
  dateNum: string;
  day: string;
  time: string;
  venue: string;
  city: string;
  place: string; // "Venue, City"
  tagline: string;
  footer: string;
  schedule: WeddingEvent[];
  focus: WeddingEvent | null;
  assetKind: CampaignAsset["kind"];
  native: {
    show: boolean;
    led: boolean;
    title: string;
    a: string;
    b: string;
    tagline: string;
    font: string;
    weight: number;
    script: string;
  };
}

export function buildContent(project: WeddingProject, asset?: CampaignAsset | null): PosterContent {
  const { a, b } = displayNames(project);
  const d = getDirection(project.direction);
  const lang = project.language.secondary;
  const info = langInfo(lang);
  const font = nativeFont(lang, d.nativeVoice, d.calligraphicNative);
  const kind = asset?.kind ?? "main";
  const focus = asset?.eventId ? project.events.find((e) => e.id === asset.eventId) ?? null : null;
  const weddingEvent = project.events.find((e) => e.kind === "wedding");

  const date = focus?.date || project.wedding.date;
  const venue = (focus?.venue || project.wedding.venue).trim();
  const city = project.wedding.city.trim();
  const showNative = Boolean(lang) && project.language.mix !== "english" && project.text.showNative;

  let feature: string | null = null;
  if (kind === "event" && focus) feature = focus.name;
  if (kind === "save-the-date") feature = "Save the Date";
  if (kind === "thank-you") feature = "Thank You";

  const kicker =
    project.text.kicker?.trim() ||
    (kind === "thank-you"
      ? "With love & gratitude"
      : kind === "save-the-date"
        ? `${a} & ${b}`
        : kind === "event"
          ? `${a} & ${b}`
          : project.wedding.tagline?.trim() || "Together with their families");

  return {
    a,
    b,
    amp: "&",
    kicker,
    feature,
    headline: kind === "main" ? project.text.headline?.trim() || null : null,
    dateLong: fmtDate(date, "long"),
    dateShort: fmtDate(date, "short"),
    dateDots: fmtDate(date, "dots"),
    dateNum: fmtDate(date, "numeric"),
    day: fmtDate(date, "day"),
    time: (focus?.time || weddingEvent?.time || "").trim(),
    venue: project.text.showVenue ? venue : "",
    city,
    place: project.text.showVenue ? [venue, city].filter(Boolean).join(", ") : city,
    tagline: project.text.showTagline ? project.wedding.tagline?.trim() || "" : "",
    footer: project.text.footer?.trim() || "",
    // Undated wedding-day events inherit the wedding date.
    schedule: sortedEvents(project.events.filter((e) => e.name.trim())).map((e) => (!e.date && e.kind === "wedding" ? { ...e, date: project.wedding.date } : e)),
    focus,
    assetKind: kind,
    native: {
      show: showNative,
      led: showNative && project.language.mix === "native-led",
      title: showNative ? nativeTitle(project) : "",
      a: showNative ? project.couple.partner1Native?.trim() || "" : "",
      b: showNative ? project.couple.partner2Native?.trim() || "" : "",
      tagline: showNative ? project.language.nativeTagline?.trim() || "" : "",
      font,
      weight: nativeWeight(font),
      script: info.script,
    },
  };
}

export function resolvePalette(concept: Concept): Palette {
  const d = getDirection(concept.style.direction);
  if (concept.style.paletteIndex === -1 && concept.style.customPalette) return concept.style.customPalette;
  return d.palettes[concept.style.paletteIndex % d.palettes.length];
}

/** Palette proposal derived from the couple's mood references (honest, client-side colour sampling). */
export function paletteFromReferences(project: WeddingProject): Palette | null {
  const cols = project.references.filter((r) => r.role === "mood").flatMap((r) => r.palette ?? []);
  if (cols.length < 3) return null;
  const lum = (h: string) => {
    const n = parseInt(h.slice(1), 16);
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };
  const sorted = [...cols].sort((x, y) => lum(y) - lum(x));
  const paper = sorted[0];
  const ink = lum(sorted[sorted.length - 1]) < 0.35 ? sorted[sorted.length - 1] : "#1a1410";
  const mids = sorted.slice(1, -1);
  return {
    name: "From your references",
    paper,
    ink,
    accent: mids[0] ?? ink,
    pop: mids[1] ?? mids[0] ?? ink,
    pop2: mids[2] ?? paper,
  };
}
