import type { Metadata } from "next";
import { HitchHome } from "@/components/home/HitchHome";

export const metadata: Metadata = {
  title: "Hitchclub — Love is in the details",
  description: "Wedding invitations for the wildly in love. Six designs, each as a personalised poster and a living wedding website.",
  openGraph: {
    title: "Hitchclub — Love is in the details",
    description: "Wedding invitations for the wildly in love.",
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: "An embroidered Hitchclub wedding invitation on burgundy velvet" }],
  },
};

export default function Landing() {
  return <HitchHome />;
}
