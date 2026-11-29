"use client";

import { useEffect, useState } from "react";
import { previewConcept, sampleProject } from "@/lib/project";
import type { DirectionId, PosterFormat, Treatment } from "@/lib/types";
import { Poster } from "./Poster";

/** Poster rendered with the fictional sample couple, for gallery/landing previews. Client-only. */
export function PreviewPoster({
  direction,
  treatment = "type",
  palette = 0,
  seed = 7,
  format = "poster",
  className,
}: {
  direction: DirectionId;
  treatment?: Treatment;
  palette?: number;
  seed?: number;
  format?: PosterFormat;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ratio = format === "story" ? "9 / 16" : format === "square" ? "1 / 1" : format === "portrait45" ? "4 / 5" : "3 / 4";
  return (
    <div className={className} style={{ aspectRatio: ratio }}>
      {mounted ? (
        <Poster project={sampleProject(direction)} concept={previewConcept(direction, treatment, seed, palette)} format={format} className="block h-full w-full" />
      ) : (
        <div className="shimmer h-full w-full" />
      )}
    </div>
  );
}
