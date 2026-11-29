import type { CultTemplateId } from "./cult";

/** Each design's ground colour (from its website theme); light grounds take dark type. */
export const GROUND: Record<CultTemplateId, { bg: string; light?: boolean }> = {
  "golden-era": { bg: "#1254d8" },
  pyaar: { bg: "#e6ae47", light: true },
  stri: { bg: "#a8251e" },
  celestial: { bg: "#53613a" },
  polaroid: { bg: "#efe6d5", light: true },
  couture: { bg: "#541525" },
};
