import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { materializePhotos, cookieName, newSession, passwordHash, rateLimit, readWedding, requestBody, sameOrigin, transaction, validateInvite, writeWedding, type WeddingRecord } from "@/lib/invite/server";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  if (!rateLimit(`create:${req.headers.get('x-forwarded-for') || 'local'}`, 10, 3600000)) return NextResponse.json({ error: "Please try again later." }, { status: 429 });
  try {
    const body = await requestBody(req), data = validateInvite(body.data);
    if (typeof body.password !== "string" || body.password.length < 12 || body.password.length > 200) throw new Error("Choose an owner password of at least 12 characters.");
    return await transaction(async () => {
      if (await readWedding(data.slug)) return NextResponse.json({ error: "This URL is taken. Choose another, or unlock your existing invitation." }, { status: 409 });
      const salt = randomBytes(16).toString("hex");
      const record: WeddingRecord = { data: await materializePhotos(data), salt, password: passwordHash(body.password,salt), sessions: [], status: body.status === "draft" ? "draft" : "published", replies: [], updatedAt: Date.now() };
      const token = newSession(record); await writeWedding(data.slug,record);
      const response = NextResponse.json({ slug: data.slug, status: record.status }, { status: 201 });
      response.cookies.set(cookieName(data.slug), token, { httpOnly: true, sameSite: "strict", secure: req.nextUrl.protocol === "https:", path: "/", maxAge: 30 * 86400 }); return response;
    });
  } catch(e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Couldn't save invitation" }, { status: 400 }); }
}
