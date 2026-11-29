import { NextRequest, NextResponse } from "next/server";
import { cookieName, newSession, passwordMatches, rateLimit, readWedding, sameOrigin, transaction, writeWedding } from "@/lib/invite/server";
export const runtime = "nodejs";
export async function POST(req:NextRequest,ctx:{params:Promise<{slug:string}>}) {
  if(!sameOrigin(req)) return NextResponse.json({error:"Invalid origin"},{status:403});
  const {slug}=await ctx.params;
  if(!rateLimit(`login:${slug}`,10,900000)) return NextResponse.json({error:"Too many attempts. Try again in 15 minutes."},{status:429});
  try { const {password}=await req.json(); if(typeof password!=="string" || password.length>200) throw new Error("Invalid password");
    return await transaction(async()=>{const r=await readWedding(slug); if(!r || !passwordMatches(password,r)) return NextResponse.json({error:"Incorrect invitation URL or password."},{status:401});
      const token=newSession(r); await writeWedding(slug,r); const response=NextResponse.json({ok:true}); response.cookies.set(cookieName(slug),token,{httpOnly:true,sameSite:"strict",secure:req.nextUrl.protocol==="https:",path:"/",maxAge:30*86400});return response;});
  }catch{return NextResponse.json({error:"Unable to unlock invitation."},{status:400});}
}
