"use client";

import { useEffect, useState } from "react";

/**
 * Photo treatments are baked with <canvas> rather than SVG filters: the result is
 * a plain data URL, so the on-screen poster and the exported PNG match exactly in
 * every browser.
 */
export type PhotoFx = "duotone" | "bw" | "halftone" | "colour" | "sepia";

const cache = new Map<string, Promise<string>>();

function hexRgb(h: string): [number, number, number] {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function load(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

async function run(src: string, fx: PhotoFx, dark: string, light: string, contrast: number): Promise<string> {
  const img = await load(src);
  const max = 1100;
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * s);
  const h = Math.round(img.naturalHeight * s);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  if (fx === "colour") {
    // Gentle print feel: slight fade + warmth
    const d = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i] * 0.92 + 18;
      d.data[i + 1] = d.data[i + 1] * 0.9 + 14;
      d.data[i + 2] = d.data[i + 2] * 0.85 + 8;
    }
    ctx.putImageData(d, 0, 0);
    return c.toDataURL("image/jpeg", 0.9);
  }
  const d = ctx.getImageData(0, 0, w, h);
  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < d.data.length; i += 4, p++) {
    let l = (0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2]) / 255;
    l = (l - 0.5) * contrast + 0.5;
    lum[p] = Math.min(1, Math.max(0, l));
  }
  const [dr, dg, db] = hexRgb(dark);
  const [lr, lg, lb] = hexRgb(light);

  if (fx === "halftone") {
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = dark;
    const cell = Math.max(5, Math.round(w / 95));
    const ang = Math.PI / 4;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const diag = Math.ceil(Math.hypot(w, h) / cell) + 2;
    for (let gy = -diag; gy < diag; gy++) {
      for (let gx = -diag; gx < diag; gx++) {
        const x = (gx * cos - gy * sin) * cell + w / 2;
        const y = (gx * sin + gy * cos) * cell + h / 2;
        if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue;
        const sx = Math.min(w - 1, Math.max(0, Math.round(x)));
        const sy = Math.min(h - 1, Math.max(0, Math.round(y)));
        const dark01 = 1 - lum[sy * w + sx];
        const r = Math.sqrt(dark01) * cell * 0.72;
        if (r < 0.4) continue;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return c.toDataURL("image/png");
  }

  for (let i = 0, p = 0; i < d.data.length; i += 4, p++) {
    const l = lum[p];
    if (fx === "bw") {
      const v = l * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    } else {
      d.data[i] = dr + (lr - dr) * l;
      d.data[i + 1] = dg + (lg - dg) * l;
      d.data[i + 2] = db + (lb - db) * l;
    }
  }
  ctx.putImageData(d, 0, 0);
  return c.toDataURL("image/jpeg", 0.9);
}

export function processPhoto(src: string, fx: PhotoFx, dark: string, light: string, contrast = 1.25) {
  const key = `${fx}|${dark}|${light}|${contrast}|${src.length}|${src.slice(-64)}`;
  let p = cache.get(key);
  if (!p) {
    p = run(src, fx, dark, light, contrast);
    cache.set(key, p);
  }
  return p;
}

export function useProcessedPhoto(src: string | null | undefined, fx: PhotoFx, dark: string, light: string, contrast = 1.25) {
  const [out, setOut] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (!src) {
      setOut(null);
      return;
    }
    processPhoto(src, fx, dark, light, contrast)
      .then((u) => alive && setOut(u))
      .catch(() => alive && setOut(null));
    return () => {
      alive = false;
    };
  }, [src, fx, dark, light, contrast]);
  return out;
}
