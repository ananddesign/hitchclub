import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { rateLimit, readWedding, sameOrigin, transaction, writeWedding } from "@/lib/invite/server";
export const runtime = "nodejs";
export async function POST(req:NextRequest,ctx:{params:Promise<{slug:string}>}) {
  if(!sameOrigin(req)) return NextResponse.json({error:"Invalid origin"},{status:403});
  const {slug}=await ctx.params;
  if(!rateLimit(`rsvp:${slug}:${req.headers.get('x-forwarded-for') || 'local'}`,30)) return NextResponse.json({error:"Please wait a minute before replying again."},{status:429});
  try { const b=await req.json(); return await transaction(async()=>{
    const r=await readWedding(slug); if(!r || r.status!=="published" || !r.data.rsvp.enabled) return NextResponse.json({error:"This invitation is not accepting replies."},{status:404});
    if(typeof b.name!=="string" || !b.name.trim() || b.name.length>120 || typeof b.attending!=="boolean" || !Number.isInteger(b.guests) || b.guests<0 || b.guests>r.data.rsvp.maxGuests || (b.attending && b.guests<1) || !Array.isArray(b.events) || b.events.some((id:unknown)=>!r.data.events.some(e=>e.id===id))) return NextResponse.json({error:"Please check your name, attendance and guest count."},{status:400});
    const entry={id:randomUUID(),invite:slug,name:b.name.trim(),attending:b.attending,guests:b.attending?b.guests:0,events:b.attending && r.data.rsvp.askEvents?[...new Set<string>(b.events)]:[],at:Date.now(),demo:false};
    r.replies.push(entry);await writeWedding(slug,r);return NextResponse.json(entry,{status:201});
  }); }catch{return NextResponse.json({error:"Your reply could not be saved. Please try again."},{status:400});}
}
