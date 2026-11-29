import { NextRequest, NextResponse } from "next/server";
import { currentAccount, normalEmail, publicAccount, sessionCookie, SESSION_COOKIE, signIn, signOut, signUp, validEmail } from "@/lib/server/accounts";
import { rateLimit, sameOrigin } from "@/lib/invite/server";

export const runtime = "nodejs";

/** Who is signed in (or null). */
export async function GET(req: NextRequest) {
  const a = await currentAccount(req.cookies.get(SESSION_COOKIE)?.value);
  return NextResponse.json({ account: a ? publicAccount(a) : null });
}

/** { mode: "signup" | "signin", email, password, name? } */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!rateLimit(`account:${ip}`, 20, 15 * 60000)) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });
  try {
    const body = await req.json();
    const email = normalEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!validEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (password.length < 8 || password.length > 200) return NextResponse.json({ error: "Use a password of at least 8 characters." }, { status: 400 });
    const { account, token } = body.mode === "signup" ? await signUp(email, password, typeof body.name === "string" ? body.name.trim() : "") : await signIn(email, password);
    const res = NextResponse.json({ account: publicAccount(account) });
    res.cookies.set(sessionCookie(token, req.nextUrl.protocol === "https:"));
    return res;
  } catch (e) {
    const status = (e as { status?: number }).status ?? 400;
    return NextResponse.json({ error: e instanceof Error && status !== 400 ? e.message : "Couldn't sign you in. Please try again." }, { status });
  }
}

/** Sign out this device. */
export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  await signOut(req.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ account: null });
  res.cookies.set({ name: SESSION_COOKIE, value: "", path: "/", maxAge: 0 });
  return res;
}
