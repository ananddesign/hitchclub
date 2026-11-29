import type { InviteThemeId } from "./types";

/** Catalogue info for the interactive templates (the look itself lives in each theme component). */
export interface InviteThemeInfo {
  id: InviteThemeId;
  name: string;
  poster: "golden-era" | "pyaar" | "stri" | "celestial" | "polaroid" | "couture"; // the poster it grows from
  chapters: string[];
  closing: string;
  blurb: string;
}

export const INVITE_THEMES: InviteThemeInfo[] = [
  { id: "celestial-garden", name: "Celestial Garden", poster: "celestial", chapters: ["Written in the Stars", "Under the Same Sky", "Be Part of Our Universe"], closing: "Among a thousand stars, we're grateful to have you in our story.", blurb: "An olive and gold celestial garden. Floating memories, drifting clouds and golden swallows lead you into a celebration written in the stars." },
  { id: "save-the-date", name: "Save the Date", poster: "polaroid", chapters: ["A Little Piece of Forever", "Our Favourite Chapter", "See You There"], closing: "Can't wait to make more memories with you.", blurb: "A personal scrapbook of photographs, handwritten memories and little paper treasures. A postcard reply, sealed with a heart." },
  { id: "embroidered-couture", name: "Embroidered Couture", poster: "couture", chapters: ["A Love Woven in Time", "The Threads of Celebration", "An Invitation to Remember"], closing: "Woven with love, completed by your presence.", blurb: "Burgundy damask, ivory silk and golden thread. An embroidered butterfly follows your story through a couture album." },
  {
    id: "golden-era",
    name: "Golden Era",
    poster: "golden-era",
    chapters: ["The Wedding of a Golden Era", "The Story of Us", "A Timeless Celebration", "Reserve Your Presence"],
    closing: "Your presence completes our Golden Era.",
    blurb: "The cobalt cover comes alive: names rise behind a black-and-white portrait, a lotus drifts in front, and the RSVP ends in a rubber stamp.",
  },
  {
    id: "pyaar",
    name: "Pyaar",
    poster: "pyaar",
    chapters: ["Love, Now Showing", "The Story So Far", "The Showtimes", "Book Your Seats"],
    closing: "Two hearts. One blockbuster. And you're invited.",
    blurb: "A retro film premiere: a projector-flicker reveal, ceremonies as showtimes, and a cinema ticket RSVP that tears at the perforation.",
  },
  {
    id: "stri",
    name: "Stri",
    poster: "stri",
    chapters: ["A Celebration of Eternal Love", "Our Story", "The Festivities", "Join the Celebration"],
    closing: "Some celebrations become memories forever.",
    blurb: "Regal and slow: a floral arch blooms flower by flower, petals drift, ceremonies form a gold timeline, and the reply is sealed in wax.",
  },
];

export const inviteTheme = (id: string) => INVITE_THEMES.find((t) => t.id === id);
