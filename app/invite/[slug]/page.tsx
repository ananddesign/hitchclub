import type { Metadata } from "next";
import { PublishedInvite } from "./PublishedInvite";
import { decodeInvite, longDate } from "@/lib/invite/data";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ d?: string; t?: string }> };

// Open Graph: names and date come from the link itself; the thumbnail is the theme's poster.
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { d, t } = await searchParams;
  const inv = d ? decodeInvite(d) : null;
  const names = inv ? `${inv.a} & ${inv.b}` : slug === "meera-and-kabir" ? "Meera & Kabir" : "You're invited";
  const when = inv ? `${longDate(inv.date)} · ${[inv.venue, inv.city].filter(Boolean).join(", ")}` : "14 February 2027 · Haveli Rang Mahal, Jaipur";
  const theme = inv?.theme ?? (t === "pyaar" || t === "stri" ? t : "golden-era");
  const title = `${names} — you're invited`;
  return {
    title,
    description: when,
    openGraph: { title, description: when, type: "website", images: [{ url: `/og/${theme}.jpg`, width: 1200, height: 630, alt: `${names} wedding invitation` }] },
    twitter: { card: "summary_large_image", title, description: when, images: [`/og/${theme}.jpg`] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <PublishedInvite slug={slug} />;
}
