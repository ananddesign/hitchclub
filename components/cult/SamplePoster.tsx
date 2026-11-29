"use client";

import { useEffect, useState } from "react";
import { cultTemplate, emptyCultData, type CultData, type CultTemplateId } from "@/lib/cult";
import { CultPoster } from "./CultPoster";

/** A cult poster with a fictional sample couple (AI artwork in /public/samples), for the landing page. */
export const SAMPLE: CultData = {
  ...emptyCultData(),
  p1: "Meera",
  p2: "Kabir",
  date: "2027-02-14",
  place: "Haveli Rang Mahal, Jaipur",
  cutouts: {
    "golden-era": { image: "/samples/golden-era.png", model: "sample", at: 0 },
    pyaar: { image: "/samples/pyaar.png", model: "sample", at: 0 },
    stri: { image: "/samples/stri.png", model: "sample", at: 0 },
    polaroid: { image: "/samples/polaroid.jpg", model: "sample", at: 0 },
  },
  decor: {
    celestial: { image: "/samples/celestial.png", model: "sample", at: 0 },
    couture: { image: "/samples/couture.png", model: "sample", at: 0 },
  },
};

export function SamplePoster({ template, className }: { template: CultTemplateId; className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className={className} style={{ aspectRatio: `${cultTemplate(template).size.w} / ${cultTemplate(template).size.h}` }}>
      {mounted ? <CultPoster data={SAMPLE} template={template} className="block h-full w-full" /> : <div className="shimmer h-full w-full" />}
    </div>
  );
}
