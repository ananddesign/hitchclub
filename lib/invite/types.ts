// Interactive wedding websites: one data structure, consumed by every theme.
// Ceremonies are plain data (name/date/time/venue), so Indian and Western
// formats are both just different event lists.

export type InviteThemeId = "golden-era" | "pyaar" | "stri" | "celestial-garden" | "save-the-date" | "embroidered-couture";

export interface InviteEvent {
  id: string;
  name: string; // "Haldi", "Rehearsal dinner", anything
  date: string; // yyyy-mm-dd
  time: string; // free text: "7:30 PM onwards"
  venue: string;
  address?: string;
  mapsUrl?: string;
  dress?: string;
  note?: string;
}

/** One milestone in the couple's story. */
export interface StoryMoment {
  id: string;
  when: string; // free text: "2019", "Monsoon 2021"
  title: string;
  text: string;
  /** Photo URL or data URL; null = text only. */
  photo: string | null;
}

export interface GalleryPhoto {
  id: string; src: string; original?: string; caption: string; x: number; y: number; zoom: number;
}

export interface InviteData {
  galleryPhotos?: GalleryPhoto[];
  monogram?: string;
  published?: boolean;
  theme: InviteThemeId;
  slug: string;
  a: string;
  b: string;
  date: string; // main wedding date, yyyy-mm-dd
  tagline: string;
  message: string; // short invitation from the couple
  venue: string;
  city: string;
  mapsUrl: string;
  /** Transparent cut-out of the couple (URL or data URL). null = no portrait. */
  portrait: string | null;
  /** True when the portrait is the built-in fictional sample couple. */
  samplePortrait: boolean;
  events: InviteEvent[];
  /** "Our story": dated milestones with photos, then a photo gallery. */
  story: { title: string; moments: StoryMoment[]; gallery: string[] };
  rsvp: { enabled: boolean; deadline: string; maxGuests: number; askEvents: boolean };
  music: string | null; // optional audio URL; without one, a generated tanpura drone is offered
}

export interface RsvpEntry {
  id: string;
  invite: string; // slug
  name: string;
  attending: boolean;
  guests: number;
  events: string[];
  at: number;
  /** True for local template previews; false for server-persisted guest replies. */
  demo: boolean;
}
