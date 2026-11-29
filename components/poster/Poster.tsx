"use client";

import { forwardRef, useId, useMemo, type ReactNode } from "react";
import { getDirection } from "@/lib/directions";
import { buildContent, FORMATS, resolvePalette } from "@/lib/poster/content";
import { useProcessedPhoto } from "@/lib/poster/imagefx";
import { useFontsReady } from "@/lib/poster/measure";
import type { CampaignAsset, Concept, DirectionId, PosterFormat, Treatment, WeddingProject } from "@/lib/types";
import { rng } from "@/lib/util";
import type { Kit } from "./kit";
import { BollywoodCollage, BollywoodPortrait, BollywoodType } from "./layouts/bollywood";
import { GigCollage, GigPortrait, GigType } from "./layouts/gig";
import { ArchiveCollage, ArchivePortrait, ArchiveType } from "./layouts/archive";
import { NewsCollage, NewsPortrait, NewsType } from "./layouts/newspaper";
import { Y2KCollage, Y2KPortrait, Y2KType } from "./layouts/y2k";
import { ArtCollage, ArtPortrait, ArtType } from "./layouts/artschool";
import {
  CultMonochrome,
  CultPopCulture,
  CultUnderground,
  GoddessDivine,
  GoddessRebellious,
  GoddessRomantic,
  RetroClassicRomance,
  RetroComedy,
  RetroLostCinema,
} from "./layouts/presets";

const LAYOUTS: Record<DirectionId, Record<Treatment, (k: Kit) => ReactNode>> = {
  bollywood: { type: BollywoodType, portrait: BollywoodPortrait, collage: BollywoodCollage },
  "indie-gig": { type: GigType, portrait: GigPortrait, collage: GigCollage },
  "desi-archive": { type: ArchiveType, portrait: ArchivePortrait, collage: ArchiveCollage },
  newspaper: { type: NewsType, portrait: NewsPortrait, collage: NewsCollage },
  y2k: { type: Y2KType, portrait: Y2KPortrait, collage: Y2KCollage },
  "art-school": { type: ArtType, portrait: ArtPortrait, collage: ArtCollage },
  goddess: { type: GoddessDivine, portrait: GoddessRomantic, collage: GoddessRebellious },
  "retro-bollywood": { type: RetroLostCinema, portrait: RetroClassicRomance, collage: RetroComedy },
  "cult-icon": { type: CultMonochrome, portrait: CultPopCulture, collage: CultUnderground },
};

export interface PosterProps {
  project: WeddingProject;
  concept: Concept;
  format?: PosterFormat;
  asset?: CampaignAsset | null;
  className?: string;
}

/**
 * The poster renderer. Artwork (AI image or procedural) sits underneath; every
 * name, date and venue is live SVG text from the couple's own data, so it is
 * always spelled exactly as entered and stays editable.
 */
export const Poster = forwardRef<SVGSVGElement, PosterProps>(function Poster({ project, concept, format = "poster", asset, className }, ref) {
  const rid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { w: W, h: H } = FORMATS[format];
  const d = getDirection(concept.style.direction);
  const f = d.fonts[concept.style.fontPairing % d.fonts.length];
  const pal = resolvePalette(concept);
  const c = useMemo(() => buildContent(project, asset), [project, asset]);

  const portrait = project.references.find((r) => r.role === "portrait")?.dataUrl ?? null;
  const fx = concept.style.photoTreatment;
  const photoDark = d.id === "y2k" ? pal.ink : pal.ink;
  const photoLight = d.id === "art-school" || d.id === "cult-icon" ? "#f4f1ea" : pal.paper;
  const photo = useProcessedPhoto(portrait, fx, photoDark, photoLight);

  const ready = useFontsReady([
    { family: f.title, weight: f.titleWeight },
    { family: f.names, weight: f.namesWeight, italic: f.italic },
    { family: f.body, weight: f.bodyWeight },
    { family: f.body, weight: 400, italic: true },
    { family: "Yellowtail" },
    { family: c.native.font, weight: c.native.weight, sample: `${c.native.title}${c.native.a}${c.native.b}` || "अ" },
  ]);

  const art = concept.art.kind === "ai" ? concept.art.dataUrl : null;
  const kit: Kit = {
    W,
    H,
    fmt: format,
    c,
    pal,
    f,
    I: concept.style.intensity / 100,
    seed: concept.style.seed,
    r: rng(concept.style.seed + format.length * 101),
    id: (s) => `${rid}${s}`,
    photo: portrait ? photo : null,
    art,
    mono: d.id === "newspaper",
  };
  const draw = LAYOUTS[d.id][concept.style.treatment];

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      className={className}
      style={{ opacity: ready ? 1 : 0, transition: "opacity .25s", background: pal.paper }}
      data-poster-ready={ready && (!portrait || photo) ? "1" : "0"}
      role="img"
      aria-label={`${concept.title} poster for ${c.a} and ${c.b}`}
    >
      {ready ? draw(kit) : <rect width={W} height={H} fill={pal.paper} />}
    </svg>
  );
});
