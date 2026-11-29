import { NextRequest,NextResponse } from "next/server";
import { cookieName,ownerAuthorized,readMedia,readWedding } from "@/lib/invite/server";
export const runtime="nodejs";
export async function GET(req:NextRequest,ctx:{params:Promise<{slug:string;id:string}>}){const {slug,id}=await ctx.params;const r=await readWedding(slug);if(!r||(r.status!=="published"&&!ownerAuthorized(req.cookies.get(cookieName(slug))?.value,r)))return new NextResponse(null,{status:404});const bytes=await readMedia(slug,id);if(!bytes)return new NextResponse(null,{status:404});return new NextResponse(new Uint8Array(bytes),{headers:{"Content-Type":`image/${id.split('.').pop()}`,"Cache-Control":"private, max-age=0, must-revalidate","X-Content-Type-Options":"nosniff"}});}
