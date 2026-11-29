import { NextRequest, NextResponse } from "next/server";
import { materializePhotos, cookieName, ownerAuthorized, readWedding, requestBody, sameOrigin, transaction, validateInvite, writeWedding } from "@/lib/invite/server";
type Context = { params: Promise<{ slug: string }> };
export const runtime = "nodejs";
export async function GET(req: NextRequest, ctx: Context) {
  const {slug} = await ctx.params; const r = await readWedding(slug);
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (req.nextUrl.searchParams.has("owner")) {
    if (!ownerAuthorized(req.cookies.get(cookieName(slug))?.value,r)) return NextResponse.json({ error: "Unlock this invitation first." }, { status: 401 });
    return NextResponse.json({ data:r.data, status:r.status, replies:r.replies }, { headers: { "Cache-Control":"no-store" } });
  }
  if (r.status !== "published") return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(r.data, { headers: { "Cache-Control":"no-store" } });
}
export async function PATCH(req: NextRequest, ctx: Context) {
  if (!sameOrigin(req)) return NextResponse.json({ error:"Invalid origin" },{status:403});
  const {slug} = await ctx.params;
  try { const body = await requestBody(req); return await transaction(async () => {
    const r = await readWedding(slug);
    if (!r || !ownerAuthorized(req.cookies.get(cookieName(slug))?.value,r)) return NextResponse.json({error:"Unlock this invitation first."},{status:401});
    if (body.data) r.data = await materializePhotos(validateInvite({...body.data,slug}));
    if (body.status && !["draft","published","unpublished"].includes(body.status)) throw new Error("Invalid publication status");
    if(body.status) r.status = body.status;
    r.updatedAt = Date.now(); await writeWedding(slug,r); return NextResponse.json({slug,status:r.status});
  }); } catch(e) { return NextResponse.json({error:e instanceof Error ? e.message : "Couldn't update invitation"},{status:400}); }
}
