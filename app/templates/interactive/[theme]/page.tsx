import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoInvite } from "./DemoInvite";
import { INVITE_THEMES, inviteTheme } from "@/lib/invite/themes";

export function generateStaticParams() {
  return INVITE_THEMES.map((t) => ({ theme: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ theme: string }> }): Promise<Metadata> {
  const t = inviteTheme((await params).theme);
  if (!t) return {};
  const title = `Meera & Kabir · ${t.name} interactive invitation`;
  return {
    title,
    description: `${t.chapters[0]} — 14 February 2027, Haveli Rang Mahal, Jaipur. A live demo of the ${t.name} wedding website.`,
    openGraph: { title, description: t.closing, images: [{ url: (t.poster === "celestial" || t.poster === "couture" ? `/samples/${t.poster}.png` : t.poster === "polaroid" ? "/samples/polaroid.jpg" : `/og/${t.id}.jpg`), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, images: [(t.poster === "celestial" || t.poster === "couture" ? `/samples/${t.poster}.png` : t.poster === "polaroid" ? "/samples/polaroid.jpg" : `/og/${t.id}.jpg`)] },
  };
}

export default async function Page({ params }: { params: Promise<{ theme: string }> }) {
  const t = inviteTheme((await params).theme);
  if (!t) notFound();
  return <DemoInvite theme={t.id} />;
}
