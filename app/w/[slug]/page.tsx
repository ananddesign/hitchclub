import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InviteSite } from "@/components/invite/InviteSite";
import { readWedding } from "@/lib/invite/server";
import { longDate } from "@/lib/invite/data";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;const r=await readWedding(slug);if(!r || r.status!=="published")return {title:"Invitation unavailable",robots:{index:false,follow:false}};
  const inv=r.data,title=`${inv.a} & ${inv.b} — you're invited`,description=`${longDate(inv.date)} · ${inv.venue}, ${inv.city}`;
  return {title,description,openGraph:{title,description,type:"website",url:`/w/${slug}`},twitter:{card:"summary",title,description}};
}
export default async function Page({params}:Props){const r=await readWedding((await params).slug);if(!r || r.status!=="published")notFound();return <InviteSite inv={{...r.data,published:true}}/>;}
