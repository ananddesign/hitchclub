import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import type { InviteData, RsvpEntry } from "./types";
import { inviteTheme } from "./themes";

// A single Node deployment with a persistent volume. Do not put this directory in public/.
const root = process.env.INVITE_DATA_DIR || path.join(process.cwd(), ".invite-data");
export type WeddingRecord = { data: InviteData; password: string; salt: string; sessions: { hash: string; expires: number }[]; status: "draft" | "published" | "unpublished"; replies: RsvpEntry[]; updatedAt: number };
let queue: Promise<unknown> = Promise.resolve();
export function transaction<T>(fn: () => Promise<T>): Promise<T> { const result = queue.then(fn); queue = result.catch(() => {}); return result; }
export function validSlug(slug: string) { return /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/.test(slug); }
export async function readWedding(slug: string): Promise<WeddingRecord | null> {
  if (!validSlug(slug)) return null;
  try { return JSON.parse(await readFile(path.join(root, `${slug}.json`), "utf8")); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return null; throw e; }
}
export async function writeWedding(slug: string, record: WeddingRecord) {
  if (!validSlug(slug)) throw new Error("Use a URL name with letters, numbers and hyphens (up to 80 characters).");
  await mkdir(root, { recursive: true, mode: 0o700 });
  const dest = path.join(root, `${slug}.json`), tmp = `${dest}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(tmp, JSON.stringify(record), { mode: 0o600 }); await rename(tmp, dest);
}
export function passwordHash(password: string, salt: string) { return scryptSync(password, salt, 64).toString("hex"); }
export function passwordMatches(password: string, r: WeddingRecord) { return timingSafeEqual(Buffer.from(passwordHash(password, r.salt), "hex"), Buffer.from(r.password, "hex")); }
export function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function ownerAuthorized(token: string | undefined, r: WeddingRecord) { return !!token && r.sessions.some(s => s.expires > Date.now() && s.hash === tokenHash(token)); }
export function newSession(r: WeddingRecord) { const token = randomBytes(32).toString("hex"); r.sessions = [...r.sessions.filter(s => s.expires > Date.now()).slice(-9), { hash: tokenHash(token), expires: Date.now() + 30 * 86400000 }]; return token; }
export function cookieName(slug: string) { return `wedding-owner-${slug}`; }
export function sameOrigin(request: Request) { const origin = request.headers.get("origin"); return !origin || origin === new URL(request.url).origin; }
const limits = new Map<string, { n: number; until: number }>();
export function rateLimit(key: string, max: number, ms = 60000) { const now = Date.now(); for (const [k,v] of limits) if(v.until < now) limits.delete(k); const v = limits.get(key) || { n: 0, until: now + ms }; v.n++; limits.set(key,v); return v.n <= max; }
const text = (v: unknown, max = 2000): v is string => typeof v === "string" && v.length <= max;
const image = (v: unknown): boolean => v === null || (text(v, 16000000) && (/^data:image\/(png|jpeg|webp|avif);base64,[A-Za-z0-9+/=]+$/.test(v) || /^\/(?!\/)/.test(v) || /^https:\/\//.test(v)));
const url = (v: unknown): boolean => v === "" || v === undefined || v === null || (text(v, 2000) && /^https?:\/\//.test(v));
export function validateInvite(value: unknown): InviteData {
  const v = value as InviteData;
  if (!v || !inviteTheme(v.theme) || !text(v.a,100) || !v.a.trim() || !text(v.b,100) || !v.b.trim() || !validSlug(v.slug)) throw new Error("Names, a valid URL name and a template are required.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || !Number.isFinite(Date.parse(v.date)) || !text(v.message,5000) || !text(v.tagline,500) || !text(v.venue,300) || !text(v.city,200) || !url(v.mapsUrl) || !url(v.music) || !image(v.portrait) || (v.monogram !== undefined && !text(v.monogram,8))) throw new Error("Check the wedding details, image format and links.");
  if (!Array.isArray(v.events) || v.events.length > 30 || v.events.some(e => !e || !text(e.id,100) || !text(e.name,200) || !text(e.date,20) || !text(e.time,100) || !text(e.venue,300) || !url(e.mapsUrl) || (e.note !== undefined && !text(e.note,2000)) || (e.dress !== undefined && !text(e.dress,300)))) throw new Error("Check the ceremony details.");
  if (!v.story || !text(v.story.title,300) || !Array.isArray(v.story.moments) || v.story.moments.length > 30 || v.story.moments.some(m => !m || !text(m.id,100) || !text(m.title,300) || !text(m.when,100) || !text(m.text,5000) || !image(m.photo)) || !Array.isArray(v.story.gallery) || v.story.gallery.length > 12 || v.story.gallery.some(p => !image(p))) throw new Error("Check your story and photographs.");
  if (v.galleryPhotos && (!Array.isArray(v.galleryPhotos) || v.galleryPhotos.length > 10 || v.galleryPhotos.some(p => !p || !text(p.id,100) || !image(p.src) || (p.original !== undefined && !image(p.original)) || !text(p.caption,500) || !Number.isFinite(p.x) || p.x < 0 || p.x > 100 || !Number.isFinite(p.y) || p.y < 0 || p.y > 100 || !Number.isFinite(p.zoom) || p.zoom < 1 || p.zoom > 3))) throw new Error("Use up to 10 photographs with valid crops.");
  if (!v.rsvp || typeof v.rsvp.enabled !== "boolean" || typeof v.rsvp.askEvents !== "boolean" || !text(v.rsvp.deadline,20) || !Number.isInteger(v.rsvp.maxGuests) || v.rsvp.maxGuests < 1 || v.rsvp.maxGuests > 12) throw new Error("Choose between 1 and 12 guests per reply.");
  return { ...v, published: true };
}
export async function requestBody(req: Request) { const raw = await req.text(); if (raw.length > 80_000_000) throw new Error("Invitation is too large. Use smaller photographs."); return JSON.parse(raw); }

export async function materializePhotos(data: InviteData): Promise<InviteData> {
  const dir = path.join(root, "media", data.slug); await mkdir(dir,{recursive:true,mode:0o700});
  async function save(src: string | null): Promise<string | null> {
    if (!src?.startsWith("data:")) return src;
    const match = /^data:image\/(png|jpeg|webp|avif);base64,(.+)$/.exec(src);
    if (!match) throw new Error("Unsupported photograph format");
    const bytes = Buffer.from(match[2],"base64"), id = `${createHash("sha256").update(bytes).digest("hex")}.${match[1]}`;
    await writeFile(path.join(dir,id),bytes,{mode:0o600});
    return `/api/weddings/${data.slug}/media/${id}`;
  }
  return {...data, portrait:await save(data.portrait), story:{...data.story,moments:await Promise.all(data.story.moments.map(async m=>({...m,photo:await save(m.photo)}))),gallery:await Promise.all(data.story.gallery.map(async src=>(await save(src))!))},galleryPhotos:data.galleryPhotos?await Promise.all(data.galleryPhotos.map(async p=>({...p,src:(await save(p.src))!,...(p.original?{original:(await save(p.original))!}:{})}))):undefined};
}
export async function readMedia(slug:string,id:string) { if(!validSlug(slug)||!/^\w{64}\.(png|jpeg|webp|avif)$/.test(id))return null;try{return await readFile(path.join(root,"media",slug,id));}catch{return null;} }
