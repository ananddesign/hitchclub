import type { InviteThemeId } from "./types";

/** Catalogue info for the interactive templates (the look itself lives in each theme component). */
export interface InviteThemeInfo {
  id: InviteThemeId;
  name: string;
  poster: "golden-era" | "pyaar" | "stri"; // the poster it grows from
  chapters: [string, string, string];
  closing: string;
  blurb: string;
}

export const INVITE_THEMES: InviteThemeInfo[] = [
  {
    id: "golden-era",
    name: "Golden Era",
    poster: "golden-era",
    chapters: ["The Wedding of a Golden Era", "A Timeless Celebration", "Reserve Your Presence"],
    closing: "Your presence completes our Golden Era.",
    blurb: "The cobalt cover comes alive: names rise behind a black-and-white portrait, a lotus drifts in front, and the RSVP ends in a rubber stamp.",
  },
  {
    id: "pyaar",
    name: "Pyaar",
    poster: "pyaar",
    chapters: ["Love, Now Showing", "The Showtimes", "Book Your Seats"],
    closing: "Two hearts. One blockbuster. And you're invited.",
    blurb: "A retro film premiere: a projector-flicker reveal, ceremonies as showtimes, and a cinema ticket RSVP that tears at the perforation.",
  },
  {
    id: "stri",
    name: "Stri",
    poster: "stri",
    chapters: ["A Celebration of Eternal Love", "The Festivities", "Join the Celebration"],
    closing: "Some celebrations become memories forever.",
    blurb: "Regal and slow: a floral arch blooms flower by flower, petals drift, ceremonies form a gold timeline, and the reply is sealed in wax.",
  },
];

export const inviteTheme = (id: string) => INVITE_THEMES.find((t) => t.id === id);
