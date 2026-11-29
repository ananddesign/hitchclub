import { fmtDate } from "../util";
import type { InviteData, InviteEvent, InviteThemeId, RsvpEntry } from "./types";

/** People-only cut-outs of the fictional sample couple (flowers are separate layers). */
export const SAMPLE_PORTRAIT: Record<InviteThemeId, string> = {
  "golden-era": "/invite/golden-couple.webp",
  pyaar: "/invite/pyaar.webp",
  stri: "/invite/stri-couple.webp",
  "celestial-garden": "",
  "save-the-date": "/invite/scrapbook-couple.webp",
  "embroidered-couture": "",
};

/** The sample wedding used by every live demo — the same fictional couple as the posters. */
export function sampleInvite(theme: InviteThemeId): InviteData {
  return {
    theme,
    slug: "meera-and-kabir",
    a: "Meera",
    b: "Kabir",
    date: "2027-02-14",
    tagline: theme === "celestial-garden" ? "Written in the stars, rooted in love" : theme === "save-the-date" ? "Our favourite chapter starts with you" : theme === "embroidered-couture" ? "A love woven in time" : theme === "golden-era" ? "The Wedding Of A Golden Era" : theme === "pyaar" ? "Love, now showing" : "A celebration of eternal love",
    message:
      "After years of stolen glances, long phone calls and one very persistent aunty, we're making it official. Come and celebrate with the people who make our story complete.",
    venue: "Haveli Rang Mahal",
    city: "Jaipur",
    mapsUrl: "",
    portrait: SAMPLE_PORTRAIT[theme],
    samplePortrait: true,
    events: [
      { id: "haldi", name: "Haldi", date: "2027-02-12", time: "10:00 AM", venue: "The Courtyard, Haveli Rang Mahal", dress: "Shades of yellow", note: "Wear something you don't mind turning golden." },
      { id: "mehendi", name: "Mehendi", date: "2027-02-12", time: "4:00 PM", venue: "Bagh Lawn, Haveli Rang Mahal", dress: "Greens & florals", note: "Henna artists, chai and old film songs all afternoon." },
      { id: "sangeet", name: "Sangeet", date: "2027-02-13", time: "7:30 PM onwards", venue: "Rooftop Durbar, Haveli Rang Mahal", dress: "Dance-floor glamour", note: "Both families have been rehearsing. Brace yourselves." },
      { id: "wedding", name: "Wedding", date: "2027-02-14", time: "6:00 PM", venue: "Haveli Rang Mahal", dress: "Indian festive", note: "Ceremony at sunset, dinner under the stars." },
      { id: "reception", name: "Reception", date: "2027-02-15", time: "8:00 PM", venue: "Sheesh Mahal Hall", dress: "Black tie or Indo-western", note: "One last night of dancing before everyone flies home." },
    ],
    story: {
      title: STORY_TITLE[theme],
      moments: [
        { id: "met", when: "2019", title: "Cutting chai, Churchgate", text: "Kabir missed his train. Meera shared her umbrella — and, somehow, her chai.", photo: "/invite/story/chai.webp" },
        { id: "far", when: "2021", title: "Two cities, one playlist", text: "Pune to Bengaluru: seven hours apart by bus, never apart on the phone.", photo: "/invite/story/train.webp" },
        { id: "film", when: "2023", title: "Our first film", text: "A 1970s rerun, a broken projector and the longest interval of their lives.", photo: "/invite/story/tickets.webp" },
        { id: "ask", when: "2025", title: "The question", text: "On a Jaipur rooftop at Makar Sankranti, between two kites, Kabir finally asked.", photo: "/invite/story/kites.webp" },
        { id: "next", when: "2027", title: "Forever, next", text: "One haveli, five days, everyone we love. The best part of the story starts here.", photo: "/invite/story/ring.webp" },
      ],
      gallery: ["/invite/story/scooter.webp", "/invite/story/chai.webp", "/invite/story/sangeet.webp", "/invite/story/tickets.webp", "/invite/story/kites.webp", "/invite/story/train.webp"],
    },
    rsvp: { enabled: true, deadline: "2027-01-15", maxGuests: 4, askEvents: true },
    music: null,
  };
}

/** Fills fields added after a draft was saved (older drafts have no story). */
export function normalizeInvite(inv: InviteData): InviteData {
  return inv.story?.moments ? inv : { ...inv, story: sampleInvite(inv.theme).story };
}

/** Default story title per theme (used when switching themes keeps the sample title). */
export const STORY_TITLE: Record<InviteThemeId, string> = { "golden-era": "The Story of Us", pyaar: "The Story So Far", stri: "Our Story", "celestial-garden": "Under the Same Sky", "save-the-date": "Our Favourite Chapter", "embroidered-couture": "The Threads of Celebration" };

export const coupleSlug = (a: string, b: string) =>
  `${a}-and-${b}`
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "our-wedding";

/* ---------- formatting ---------- */

export const longDate = (d: string) => (d ? fmtDate(d, "long") : "Date to be announced");
export const dayName = (d: string) => (d ? fmtDate(d, "day") : "");
export const dots = (d: string) => (d ? fmtDate(d, "dots") : "");
export const shortDate = (d: string) => (d ? fmtDate(d, "short") : "");

export function directionsUrl(e: { venue: string; address?: string; mapsUrl?: string }, city = "") {
  if (e.mapsUrl) return e.mapsUrl;
  const q = [e.address || e.venue, city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/* ---------- calendar ---------- */

function icsTime(date: string, time: string) {
  // Best effort: parse "6:00 PM" style times; fall back to an all-day entry.
  const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(time || "");
  const d = date.replace(/-/g, "");
  if (!m) return { start: `;VALUE=DATE:${d}`, end: null };
  let h = Number(m[1]) % 12;
  if ((m[3] || "").toLowerCase() === "pm") h += 12;
  if (!m[3] && Number(m[1]) === 12) h = 12;
  const mm = m[2] ?? "00";
  const start = `${d}T${String(h).padStart(2, "0")}${mm}00`;
  const endH = Math.min(23, h + 3);
  return { start: `:${start}`, end: `:${d}T${String(endH).padStart(2, "0")}${mm}00` };
}

export function calendarIcs(inv: InviteData) {
  const esc = (s: string) => s.replace(/[,;\\]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shaadi Posters//Invite//EN", "CALSCALE:GREGORIAN"];
  const events: InviteEvent[] = inv.events.length ? inv.events : [{ id: "w", name: "Wedding", date: inv.date, time: "", venue: inv.venue }];
  for (const e of events) {
    if (!e.date) continue;
    const t = icsTime(e.date, e.time);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${inv.slug}-${e.id}@shaadi-posters`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      `DTSTART${t.start}`,
      ...(t.end ? [`DTEND${t.end}`] : []),
      `SUMMARY:${esc(`${e.name} · ${inv.a} & ${inv.b}`)}`,
      `LOCATION:${esc([e.venue, inv.city].filter(Boolean).join(", "))}`,
      ...(e.dress ? [`DESCRIPTION:${esc(`Dress code: ${e.dress}`)}`] : []),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadCalendar(inv: InviteData) {
  const blob = new Blob([calendarIcs(inv)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${inv.slug}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ---------- sharing ---------- */

export function inviteText(inv: InviteData) {
  return `${inv.a} & ${inv.b} are getting married — ${longDate(inv.date)}, ${[inv.venue, inv.city].filter(Boolean).join(", ")}. Open your invitation:`;
}

export async function shareInvite(inv: InviteData, url: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (navigator.share) {
      await navigator.share({ title: `${inv.a} & ${inv.b}`, text: inviteText(inv), url });
      return "shared";
    }
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return "failed";
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}

export const whatsappUrl = (inv: InviteData, url: string) => `https://wa.me/?text=${encodeURIComponent(`${inviteText(inv)} ${url}`)}`;

/* ---------- URL encoding (text only: photos can't travel in a link) ---------- */

type Portable = Omit<InviteData, "portrait" | "samplePortrait"> & { p?: "sample" };

export function encodeInvite(inv: InviteData) {
  const travels = (u: string | null) => (u && !u.startsWith("data:") ? u : null);
  const portable: Portable = {
    ...inv,
    story: {
      ...inv.story,
      moments: inv.story.moments.map((m) => ({ ...m, photo: travels(m.photo) })),
      gallery: inv.story.gallery.filter((g) => !g.startsWith("data:")),
    },
    ...(inv.samplePortrait ? { p: "sample" as const } : {}),
  };
  delete (portable as Partial<InviteData>).portrait;
  delete (portable as Partial<InviteData>).samplePortrait;
  const bytes = new TextEncoder().encode(JSON.stringify(portable));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeInvite(s: string): InviteData | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes)) as Portable;
    if (!p.a || !p.theme) return null;
    const { p: sample, ...rest } = p;
    return {
      ...rest,
      story: rest.story ?? { title: STORY_TITLE[p.theme], moments: [], gallery: [] },
      portrait: sample ? SAMPLE_PORTRAIT[p.theme] : null,
      samplePortrait: !!sample,
    };
  } catch {
    return null;
  }
}

/* ---------- local storage: drafts, published copies (with photo), demo RSVPs ---------- */

const DB = "shaadi-invites";

function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("invites");
      r.result.createObjectStore("rsvps", { keyPath: "id" });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function getInvite(key: string): Promise<InviteData | null> {
  const d = await db();
  return new Promise((res) => {
    const g = d.transaction("invites").objectStore("invites").get(key);
    g.onsuccess = () => res((g.result as InviteData) ?? null);
    g.onerror = () => res(null);
  });
}

export async function putInvite(key: string, inv: InviteData) {
  const d = await db();
  return new Promise<void>((res, rej) => {
    const t = d.transaction("invites", "readwrite");
    t.objectStore("invites").put(inv, key);
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
  });
}

/** Demo RSVP: saved in this browser only, never sent to the couple. */
export async function saveDemoRsvp(entry: Omit<RsvpEntry, "id" | "at" | "demo">): Promise<RsvpEntry> {
  const full: RsvpEntry = { ...entry, id: Math.random().toString(36).slice(2), at: Date.now(), demo: true };
  const d = await db();
  await new Promise<void>((res, rej) => {
    const t = d.transaction("rsvps", "readwrite");
    t.objectStore("rsvps").put(full);
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
  });
  return full;
}
