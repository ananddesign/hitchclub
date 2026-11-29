"use client";

import { useEffect, useState } from "react";

/**
 * Cuts the couple out of their own photo, in the browser, with MediaPipe's
 * selfie segmentation (Apache-2.0, self-hosted in /public). The pixels are the
 * real photo — faces are never redrawn by an AI model.
 */

type Segmenter = import("@mediapipe/tasks-vision").ImageSegmenter;
let segmenter: Promise<Segmenter> | null = null;

function getSegmenter() {
  segmenter ??= (async () => {
    const { FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks("/mediapipe");
    return ImageSegmenter.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: "/models/selfie_multiclass_256x256.tflite", delegate: "CPU" },
      runningMode: "IMAGE",
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    });
  })();
  return segmenter;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Couldn't read the photo"));
    i.src = src;
  });
}

/** Returns a transparent PNG data URL of the people in the photo. */
export async function cutOutPeople(photo: string, opts: { accessories?: boolean } = {}): Promise<string> {
  const [seg, img] = await Promise.all([getSegmenter(), loadImage(photo)]);
  const result = seg.segment(img);
  try {
    // Classes: 0 background, 1 hair, 2 body skin, 3 face skin, 4 clothes, 5 others (props, objects).
    // Keep only the people themselves, so stray objects in the background don't come along.
    const masks = result.confidenceMasks;
    if (!masks || masks.length < 5) throw new Error("Segmentation returned no mask");
    const mw = masks[0].width;
    const mh = masks[0].height;
    // accessories (class 5) = turbans, veils, hats, bouquets: wanted when the whole figure is outlined.
    const person = (opts.accessories ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]).map((i) => masks[i].getAsFloat32Array());
    const bg = new Float32Array(mw * mh);
    for (let i = 0; i < bg.length; i++) bg[i] = 1 - person.reduce((sum, m) => sum + m[i], 0);
    const m = document.createElement("canvas");
    m.width = mw;
    m.height = mh;
    const mctx = m.getContext("2d")!;
    const md = mctx.createImageData(mw, mh);
    for (let i = 0; i < bg.length; i++) {
      // smoothstep on person probability for a clean but soft edge
      const p = Math.min(1, Math.max(0, (1 - bg[i] - 0.25) / 0.5));
      md.data[i * 4 + 3] = Math.round(p * p * (3 - 2 * p) * 255);
    }
    mctx.putImageData(md, 0, 0);

    const out = document.createElement("canvas");
    out.width = img.naturalWidth;
    out.height = img.naturalHeight;
    const ctx = out.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(m, 0, 0, out.width, out.height);
    return out.toDataURL("image/png");
  } finally {
    result.close();
  }
}

export type CutFx = "bw" | "sepia" | "colour";

const fxCache = new Map<string, Promise<string>>();

/** Black-and-white / sepia / warm-colour treatment that keeps the transparency. */
export function treatCutout(src: string, fx: CutFx): Promise<string> {
  const key = `${fx}|${src.length}|${src.slice(-48)}`;
  let p = fxCache.get(key);
  if (!p) {
    p = loadImage(src).then((img) => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < d.data.length; i += 4) {
        const r = d.data[i], g = d.data[i + 1], b = d.data[i + 2];
        if (fx === "colour") {
          d.data[i] = Math.min(255, r * 1.04 + 6);
          d.data[i + 1] = g * 0.98;
          d.data[i + 2] = b * 0.92;
          continue;
        }
        let l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        l = Math.min(1, Math.max(0, (l - 0.5) * 1.25 + 0.5)); // a touch of print contrast
        if (fx === "bw") d.data[i] = d.data[i + 1] = d.data[i + 2] = l * 255;
        else {
          // sepia: dark brown -> warm paper
          d.data[i] = 42 + (234 - 42) * l;
          d.data[i + 1] = 26 + (215 - 26) * l;
          d.data[i + 2] = 16 + (176 - 16) * l;
        }
      }
      ctx.putImageData(d, 0, 0);
      return c.toDataURL("image/png");
    });
    fxCache.set(key, p);
  }
  return p;
}

export function useTreatedCutout(src: string | null | undefined, fx: CutFx) {
  const [out, setOut] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    setOut(null);
    if (src) treatCutout(src, fx).then((u) => alive && setOut(u)).catch(() => alive && setOut(null));
    return () => {
      alive = false;
    };
  }, [src, fx]);
  return out;
}

const cutCache = new Map<string, Promise<string>>();

/** Cut-out of any photo (e.g. an AI scene), cached; null until ready. */
export function useCutoutOf(src: string | null | undefined, opts: { accessories?: boolean } = {}) {
  const [out, setOut] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    setOut(null);
    if (!src) return;
    const key = `${opts.accessories ? "a" : ""}|${src.length}|${src.slice(-48)}`;
    let p = cutCache.get(key);
    if (!p) {
      p = cutOutPeople(src, opts);
      cutCache.set(key, p);
    }
    p.then((u) => alive && setOut(u)).catch(() => alive && setOut(null));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, opts.accessories]);
  return out;
}

export interface Heads {
  w: number; // source image size
  h: number;
  /** Top of each person's head in normalised image coords, left person first. */
  heads: { x: number; y: number }[];
}

/** Finds the top of the left and right person's head in a cut-out, to place their names above them. */
export function useHeads(cut: string | null) {
  const [heads, setHeads] = useState<Heads | null>(null);
  useEffect(() => {
    let alive = true;
    setHeads(null);
    if (!cut) return;
    loadImage(cut)
      .then((img) => {
        const sw = 240;
        const sh = Math.round((img.naturalHeight / img.naturalWidth) * sw);
        const c = document.createElement("canvas");
        c.width = sw;
        c.height = sh;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0, sw, sh);
        const { data } = ctx.getImageData(0, 0, sw, sh);
        const top = new Array<number>(sw).fill(Infinity);
        for (let x = 0; x < sw; x++)
          for (let y = 0; y < sh; y++)
            if (data[(y * sw + x) * 4 + 3] > 128) {
              top[x] = y;
              break;
            }
        const cols = top.map((t, x) => ({ t, x })).filter((c) => c.t < Infinity);
        if (!cols.length) return alive && setHeads({ w: img.naturalWidth, h: img.naturalHeight, heads: [] });
        const x0 = cols[0].x;
        const x1 = cols[cols.length - 1].x;
        const mid = (x0 + x1) / 2;
        const peak = (part: typeof cols) => {
          const minT = Math.min(...part.map((c) => c.t));
          const near = part.filter((c) => c.t <= minT + 2);
          return { x: near.reduce((s, c) => s + c.x, 0) / near.length / sw, y: minT / sh };
        };
        const left = cols.filter((c) => c.x < mid);
        const right = cols.filter((c) => c.x >= mid);
        const hs = [left, right].filter((p) => p.length).map(peak);
        if (alive) setHeads({ w: img.naturalWidth, h: img.naturalHeight, heads: hs });
      })
      .catch(() => alive && setHeads(null));
    return () => {
      alive = false;
    };
  }, [cut]);
  return heads;
}

/** Crops a transparent PNG to its visible pixels (so a portrait can sit on a section's bottom edge). */
export async function trimTransparent(src: string): Promise<string> {
  const img = await loadImage(src);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return src;
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext("2d")!.drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL("image/webp", 0.9);
}
