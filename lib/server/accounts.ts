import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { transaction } from "@/lib/invite/server";

// Hitchclub accounts: email + password (scrypt), with httpOnly session cookies.
// Stored beside the published invitations, never in public/.
const root = path.join(process.env.INVITE_DATA_DIR || path.join(process.cwd(), ".invite-data"), "accounts");
const SESSION_DAYS = 30;
export const SESSION_COOKIE = "hc-session";

export type Account = { email: string; name: string; salt: string; password: string; sessions: { hash: string; expires: number }[]; createdAt: number };
export type PublicAccount = { email: string; name: string };

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const fileFor = (email: string) => path.join(root, `${sha(email)}.json`);
export const normalEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase() : "");
export const validEmail = (e: string) => e.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const publicAccount = (a: Account): PublicAccount => ({ email: a.email, name: a.name });

export async function readAccount(email: string): Promise<Account | null> {
  try {
    return JSON.parse(await readFile(fileFor(email), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}
async function writeAccount(a: Account) {
  await mkdir(root, { recursive: true, mode: 0o700 });
  const dest = fileFor(a.email);
  const tmp = `${dest}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(tmp, JSON.stringify(a), { mode: 0o600 });
  await rename(tmp, dest);
}

const hash = (password: string, salt: string) => scryptSync(password, salt, 64).toString("hex");
function matches(password: string, a: Account) {
  return timingSafeEqual(Buffer.from(hash(password, a.salt), "hex"), Buffer.from(a.password, "hex"));
}
function startSession(a: Account) {
  const token = randomBytes(32).toString("hex");
  a.sessions = [...a.sessions.filter((s) => s.expires > Date.now()).slice(-9), { hash: sha(token), expires: Date.now() + SESSION_DAYS * 86400000 }];
  // the cookie names the account (by hash) so lookups never scan every file
  return `${sha(a.email)}.${token}`;
}

export async function signUp(email: string, password: string, name: string) {
  return transaction(async () => {
    if (await readAccount(email)) throw Object.assign(new Error("An account with this email already exists. Sign in instead."), { status: 409 });
    const salt = randomBytes(16).toString("hex");
    const a: Account = { email, name: name.slice(0, 80), salt, password: hash(password, salt), sessions: [], createdAt: Date.now() };
    const token = startSession(a);
    await writeAccount(a);
    return { account: a, token };
  });
}

export async function signIn(email: string, password: string) {
  return transaction(async () => {
    const a = await readAccount(email);
    // same message either way, so the form doesn't reveal which emails exist
    if (!a || !matches(password, a)) throw Object.assign(new Error("That email and password don't match."), { status: 401 });
    const token = startSession(a);
    await writeAccount(a);
    return { account: a, token };
  });
}

async function fromCookie(cookie: string | undefined) {
  const [id, token] = (cookie || "").split(".");
  if (!id || !token || !/^[a-f0-9]{64}$/.test(id)) return null;
  try {
    const a: Account = JSON.parse(await readFile(path.join(root, `${id}.json`), "utf8"));
    return a.sessions.some((s) => s.expires > Date.now() && s.hash === sha(token)) ? { a, token } : null;
  } catch {
    return null;
  }
}

export async function currentAccount(cookie: string | undefined) {
  return (await fromCookie(cookie))?.a ?? null;
}

export async function signOut(cookie: string | undefined) {
  return transaction(async () => {
    const found = await fromCookie(cookie);
    if (!found) return;
    found.a.sessions = found.a.sessions.filter((s) => s.hash !== sha(found.token));
    await writeAccount(found.a);
  });
}

export const sessionCookie = (token: string, secure: boolean) => ({
  name: SESSION_COOKIE,
  value: token,
  httpOnly: true,
  sameSite: "lax" as const,
  secure,
  path: "/",
  maxAge: SESSION_DAYS * 86400,
});
