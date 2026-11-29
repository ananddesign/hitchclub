"use client";

import type { ReferenceImage, ReferenceRole } from "./types";
import { uid } from "./util";

const MAX_EDGE = 1400;
export const MAX_REFERENCES = 8;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image"));
    img.src = src;
  });
}

/** Reads, downscales and samples a palette. The resulting data URL is what generation uses. */
export async function fileToReference(file: File, role: ReferenceRole): Promise<ReferenceImage> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image`);
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0, w, h);
    return {
      id: uid("ref_"),
      name: file.name,
      role,
      dataUrl: c.toDataURL("image/jpeg", 0.86),
      width: w,
      height: h,
      palette: samplePalette(ctx, w, h),
      addedAt: Date.now(),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Tiny median-free quantiser: bucket pixels, rank by population x saturation. */
function samplePalette(ctx: CanvasRenderingContext2D, w: number, h: number): string[] {
  const { data } = ctx.getImageData(0, 0, w, h);
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  const step = Math.max(1, Math.floor((w * h) / 20000)) * 4;
  for (let i = 0; i < data.length; i += step) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const e = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    e.r += r; e.g += g; e.b += b; e.n++;
    buckets.set(key, e);
  }
  const cols = [...buckets.values()].map((e) => {
    const r = e.r / e.n, g = e.g / e.n, b = e.b / e.n;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    return { r, g, b, score: e.n * (0.35 + sat), sat, l: (max + min) / 510 };
  });
  cols.sort((a, b) => b.score - a.score);
  const picked: typeof cols = [];
  for (const c of cols) {
    if (picked.every((p) => Math.abs(p.r - c.r) + Math.abs(p.g - c.g) + Math.abs(p.b - c.b) > 90)) picked.push(c);
    if (picked.length === 5) break;
  }
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
  return picked.map((c) => `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`);
}

export function luminance(hexColor: string) {
  const n = parseInt(hexColor.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
