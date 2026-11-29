import type { LanguageCode } from "./types";

export type Script =
  | "latin"
  | "devanagari"
  | "tamil"
  | "telugu"
  | "kannada"
  | "bengali"
  | "gujarati"
  | "malayalam"
  | "gurmukhi";

export interface LanguageInfo {
  code: LanguageCode;
  label: string;
  endonym: string;
  script: Script;
  /** Plain word for "wedding" — deliberately not a ceremony- or religion-specific phrase. */
  weddingWord: string;
  sample: string; // used to load the right font subset
}

export const LANGUAGES: LanguageInfo[] = [
  { code: "en", label: "English", endonym: "English", script: "latin", weddingWord: "Wedding", sample: "Aa" },
  { code: "hi", label: "Hindi", endonym: "हिन्दी", script: "devanagari", weddingWord: "शादी", sample: "शादी" },
  { code: "mr", label: "Marathi", endonym: "मराठी", script: "devanagari", weddingWord: "लग्न", sample: "लग्न" },
  { code: "ta", label: "Tamil", endonym: "தமிழ்", script: "tamil", weddingWord: "திருமணம்", sample: "திருமணம்" },
  { code: "te", label: "Telugu", endonym: "తెలుగు", script: "telugu", weddingWord: "పెళ్లి", sample: "పెళ్లి" },
  { code: "kn", label: "Kannada", endonym: "ಕನ್ನಡ", script: "kannada", weddingWord: "ಮದುವೆ", sample: "ಮದುವೆ" },
  { code: "bn", label: "Bengali", endonym: "বাংলা", script: "bengali", weddingWord: "বিয়ে", sample: "বিয়ে" },
  { code: "gu", label: "Gujarati", endonym: "ગુજરાતી", script: "gujarati", weddingWord: "લગ્ન", sample: "લગ્ન" },
  { code: "ml", label: "Malayalam", endonym: "മലയാളം", script: "malayalam", weddingWord: "കല്യാണം", sample: "കല്യാണം" },
  { code: "pa", label: "Punjabi", endonym: "ਪੰਜਾਬੀ", script: "gurmukhi", weddingWord: "ਵਿਆਹ", sample: "ਵਿਆਹ" },
];

export const langInfo = (code: LanguageCode | null | undefined) =>
  LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

/**
 * Native-script font voices. Not every font covers every script, so each script
 * maps to families that actually contain its glyphs (all self-hosted, OFL).
 *  - display: heavy, poster-title energy
 *  - soft: rounded / friendly
 *  - serif: high-contrast book face
 */
export type NativeVoice = "display" | "soft" | "serif" | "hand" | "condensed";

const SCRIPT_FONTS: Record<Exclude<Script, "latin">, Record<NativeVoice, string>> = {
  devanagari: {
    display: "Rozha One",
    soft: "Baloo 2",
    serif: "Noto Serif Devanagari",
    hand: "Kalam",
    condensed: "Teko",
  },
  tamil: { display: "Noto Serif Tamil", soft: "Baloo Thambi 2", serif: "Noto Serif Tamil", hand: "Baloo Thambi 2", condensed: "Baloo Thambi 2" },
  telugu: { display: "Noto Serif Telugu", soft: "Baloo Tammudu 2", serif: "Noto Serif Telugu", hand: "Baloo Tammudu 2", condensed: "Baloo Tammudu 2" },
  kannada: { display: "Noto Serif Kannada", soft: "Baloo Tamma 2", serif: "Noto Serif Kannada", hand: "Baloo Tamma 2", condensed: "Baloo Tamma 2" },
  bengali: { display: "Noto Serif Bengali", soft: "Baloo Da 2", serif: "Noto Serif Bengali", hand: "Baloo Da 2", condensed: "Baloo Da 2" },
  gujarati: { display: "Noto Serif Gujarati", soft: "Baloo Bhai 2", serif: "Noto Serif Gujarati", hand: "Baloo Bhai 2", condensed: "Baloo Bhai 2" },
  malayalam: { display: "Noto Serif Malayalam", soft: "Baloo Chettan 2", serif: "Noto Serif Malayalam", hand: "Baloo Chettan 2", condensed: "Baloo Chettan 2" },
  gurmukhi: { display: "Noto Serif Gurmukhi", soft: "Baloo Paaji 2", serif: "Noto Serif Gurmukhi", hand: "Baloo Paaji 2", condensed: "Baloo Paaji 2" },
};

/** Devanagari has a calligraphic film-title face; give Bollywood direction that one. */
export function nativeFont(code: LanguageCode | null | undefined, voice: NativeVoice, calligraphic = false): string {
  const info = langInfo(code);
  if (info.script === "latin") return "DM Sans";
  if (info.script === "devanagari" && calligraphic) return "Yatra One";
  return SCRIPT_FONTS[info.script][voice];
}

export const nativeWeight = (family: string) =>
  family.startsWith("Noto Serif") ? 900 : family.startsWith("Baloo") ? 800 : family === "Teko" ? 700 : 400;
