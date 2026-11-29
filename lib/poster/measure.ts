"use client";

import { useEffect, useState } from "react";
import { clamp } from "../util";

let ctx: CanvasRenderingContext2D | null = null;

export interface FontSpec {
  family: string;
  weight?: number;
  italic?: boolean;
}

/** Width of text in px at `size`, including SVG letter-spacing given in em. */
export function measure(text: string, f: FontSpec, size: number, letterSpacingEm = 0) {
  if (typeof document === "undefined") return text.length * size * 0.55;
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * size * 0.55;
  ctx.font = `${f.italic ? "italic " : ""}${f.weight ?? 400} ${size}px "${f.family}"`;
  return ctx.measureText(text).width + letterSpacingEm * size * Math.max(0, [...text].length - 1);
}

/** Height of the glyphs above the baseline (cap height for uppercase), in px at `size`. */
export function ascent(text: string, f: FontSpec, size: number) {
  if (typeof document === "undefined") return size * 0.72;
  ctx ??= document.createElement("canvas").getContext("2d");
  if (!ctx) return size * 0.72;
  ctx.font = `${f.italic ? "italic " : ""}${f.weight ?? 400} ${size}px "${f.family}"`;
  return ctx.measureText(text).actualBoundingBoxAscent || size * 0.72;
}

/** Largest font size (<= max) at which text fits maxW. */
export function fitSize(text: string, f: FontSpec, maxW: number, max: number, min = 6, ls = 0) {
  const w = measure(text || " ", f, 100, ls);
  if (!w) return max;
  return clamp((100 * maxW) / w, min, max);
}

const loaded = new Set<string>();

/** Loads exactly the font subsets a poster needs (sample text picks the unicode-range). */
export function useFontsReady(specs: (FontSpec & { sample?: string })[]) {
  const key = specs.map((s) => `${s.family}|${s.weight}|${s.italic}|${s.sample ?? ""}`).join(",");
  const [ready, setReady] = useState(() => specs.every((s) => loaded.has(fkey(s))));
  useEffect(() => {
    let alive = true;
    const pending = specs.filter((s) => !loaded.has(fkey(s)));
    if (!pending.length) {
      setReady(true);
      return;
    }
    Promise.all(
      pending.map((s) =>
        document.fonts
          .load(`${s.italic ? "italic " : ""}${s.weight ?? 400} 40px "${s.family}"`, s.sample || "AaBb")
          .then(() => loaded.add(fkey(s)))
          .catch(() => undefined),
      ),
    ).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ready;
}

const fkey = (s: FontSpec & { sample?: string }) => `${s.family}|${s.weight}|${s.italic}|${s.sample ?? ""}`;
