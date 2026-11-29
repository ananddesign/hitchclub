// Core data model. A WeddingProject is the unit of persistence: everything the
// couple creates (details, brief, references, concepts, campaign, exports) lives on it.

export type LanguageCode =
  | "en"
  | "hi"
  | "mr"
  | "ta"
  | "te"
  | "kn"
  | "bn"
  | "gu"
  | "ml"
  | "pa";

/** How English and the chosen Indian language are mixed on the poster. */
export type LanguageMix = "english" | "bilingual" | "native-led";

export type EventKind = "haldi" | "mehendi" | "sangeet" | "wedding" | "reception" | "custom";

export interface WeddingEvent {
  id: string;
  kind: EventKind;
  name: string;
  date: string; // yyyy-mm-dd
  time: string; // free text, e.g. "7 PM onwards"
  venue: string;
  description?: string;
}

export interface Couple {
  partner1: string;
  partner2: string;
  /** Names exactly as the couple writes them in the chosen script. Never auto-transliterated. */
  partner1Native?: string;
  partner2Native?: string;
}

export interface WeddingInfo {
  date: string;
  city: string;
  venue: string;
  tagline?: string;
}

export interface LanguageSettings {
  secondary: LanguageCode | null;
  mix: LanguageMix;
  /** The accent word/line in the Indian script (e.g. "शादी"). Editable. */
  nativeTitle?: string;
  nativeTagline?: string;
}

export type DirectionId =
  | "bollywood"
  | "indie-gig"
  | "desi-archive"
  | "newspaper"
  | "y2k"
  | "art-school"
  | "goddess"
  | "retro-bollywood"
  | "cult-icon";

export type Personality = "romantic" | "playful" | "dramatic" | "rebellious" | "nostalgic" | "minimal";
export type DesignLead = "typography" | "photography" | "illustration" | "collage";

export interface CreativeBrief {
  personality: Personality[];
  intensity: number; // 0 (subtle) .. 100 (expressive)
  lead: DesignLead;
  notes: string;
}

export type ReferenceRole = "portrait" | "mood";

export interface ReferenceImage {
  id: string;
  name: string;
  role: ReferenceRole;
  dataUrl: string; // downscaled JPEG data URL; this (not the filename) is what reaches the provider
  width: number;
  height: number;
  palette?: string[]; // dominant colours sampled client-side
  addedAt: number;
}

/** Concept treatment = the composition idea. Each direction implements all three. */
export type Treatment = "type" | "portrait" | "collage";

export type ArtSource =
  | { kind: "none" }
  | { kind: "mock" } // procedural artwork drawn by the renderer; labelled as mock in the UI
  | { kind: "ai"; dataUrl: string; provider: string; model: string; prompt: string; createdAt: number };

export interface PosterStyle {
  direction: DirectionId;
  treatment: Treatment;
  seed: number;
  paletteIndex: number; // index into direction palettes; -1 = custom
  customPalette?: Palette;
  fontPairing: number;
  intensity: number;
  photoTreatment: "duotone" | "bw" | "halftone" | "colour";
}

export interface Palette {
  name: string;
  paper: string; // background
  ink: string; // main text
  accent: string; // title / hero colour
  pop: string; // secondary ornament colour
  pop2: string; // tertiary
}

export interface TextOverrides {
  kicker?: string; // small line above title
  headline?: string; // replaces "Partner & Partner" layout title if set
  footer?: string; // credits line
  showTagline: boolean;
  showVenue: boolean;
  showNative: boolean;
}

export interface Concept {
  id: string;
  title: string;
  description: string;
  style: PosterStyle;
  art: ArtSource;
  status: "pending" | "ready" | "error";
  error?: string;
  createdAt: number;
}

export type AssetKind =
  | "main"
  | "save-the-date"
  | "event"
  | "whatsapp"
  | "story"
  | "thank-you";

export type PosterFormat = "poster" | "square" | "portrait45" | "story";

export interface CampaignAsset {
  id: string;
  kind: AssetKind;
  label: string;
  format: PosterFormat;
  eventId?: string;
}

export interface ExportRecord {
  id: string;
  label: string;
  format: PosterFormat;
  fileType: "png" | "jpeg";
  width: number;
  height: number;
  at: number;
}

export type StudioStep = "details" | "direction" | "brief" | "concepts" | "editor" | "campaign";

export interface WeddingProject {
  id: string;
  createdAt: number;
  updatedAt: number;
  step: StudioStep;
  couple: Couple;
  wedding: WeddingInfo;
  events: WeddingEvent[];
  language: LanguageSettings;
  direction: DirectionId | null;
  brief: CreativeBrief;
  references: ReferenceImage[];
  concepts: Concept[];
  selectedConceptId: string | null;
  text: TextOverrides;
  campaign: CampaignAsset[];
  exports: ExportRecord[];
}
