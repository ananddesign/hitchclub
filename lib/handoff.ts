"use client";

// Poster ⇄ website hand-off: one design, two outputs. Switching carries the
// couple's details across so nothing has to be typed twice.

import { emptyCultData, loadCult, saveCult, type CultData, type CultTemplateId } from "./cult";
import { coupleSlug, getInvite, normalizeInvite, putInvite, sampleInvite } from "./invite/data";
import type { InviteData, InviteThemeId } from "./invite/types";
import { trimTransparent } from "./photo-cutout";

export type Output = "poster" | "website";

/** Designs that exist as both a poster and a live website. */
export const WEBSITE_THEMES: InviteThemeId[] = ["golden-era", "pyaar", "stri", "celestial-garden", "save-the-date", "embroidered-couture"];
export const POSTER_WEBSITE: Record<string, InviteThemeId> = { "golden-era": "golden-era", pyaar: "pyaar", stri: "stri", celestial: "celestial-garden", polaroid: "save-the-date", couture: "embroidered-couture" };
export const hasWebsite = (id: string) => !!POSTER_WEBSITE[id];

/** Poster details → website draft (keeps the website's own events and story). */
export async function posterToWebsite(cult: CultData, themeId: string) {
  const theme = POSTER_WEBSITE[themeId] || themeId as InviteThemeId;
  const existing = await getInvite("draft").catch(() => null);
  const base: InviteData = existing ? normalizeInvite(existing) : sampleInvite(theme);
  const [venue, ...city] = (cult.place || "").split(",").map((s) => s.trim());
  const next: InviteData = {
    ...base,
    theme,
    a: cult.p1.trim() || base.a,
    b: cult.p2.trim() || base.b,
    date: cult.date || base.date,
    venue: venue || base.venue,
    city: city.join(", ") || base.city,
    tagline: cult.tagline.trim() || (base.samplePortrait ? sampleInvite(theme).tagline : base.tagline),
  };
  if (theme === "save-the-date" && cult.photo) {
    next.portrait = cult.photo; next.samplePortrait = false;
  } else if (cult.photoCut) {
    next.portrait = await trimTransparent(cult.photoCut);
    next.samplePortrait = false;
  } else if (next.samplePortrait) next.portrait = sampleInvite(theme).portrait;
  next.slug = coupleSlug(next.a, next.b);
  await putInvite("draft", next);
}

/** Website draft → poster details (keeps any poster artwork already generated). */
export async function websiteToPoster(inv: InviteData) {
  const cult = { ...emptyCultData(), ...((await loadCult().catch(() => null)) ?? {}) };
  const next: CultData = {
    ...cult,
    template: (Object.keys(POSTER_WEBSITE).find(key => POSTER_WEBSITE[key] === inv.theme) || inv.theme) as CultTemplateId,
    p1: inv.a,
    p2: inv.b,
    date: inv.date,
    place: [inv.venue, inv.city].filter(Boolean).join(", "),
    tagline: inv.tagline === sampleInvite(inv.theme).tagline ? cult.tagline : inv.tagline,
  };
  if (!inv.samplePortrait && inv.portrait) {
    // the website keeps a cut-out; the poster uses the same cut-out (faces untouched)
    next.photo = inv.portrait;
    next.photoCut = inv.portrait;
  }
  await saveCult(next);
}
