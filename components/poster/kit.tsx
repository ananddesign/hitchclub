"use client";

// Poster primitives: type, texture, and an original vocabulary of hand-built
// ornaments (folk flowers, parrots, lotus, skylines, stickers...). Layouts
// compose these; nothing here is a copy of any existing poster.

import type { ReactNode } from "react";
import type { FontPairing } from "@/lib/directions";
import type { PosterContent } from "@/lib/poster/content";
import { fitSize, type FontSpec } from "@/lib/poster/measure";
import type { Palette, PosterFormat } from "@/lib/types";
import { rng } from "@/lib/util";

export type Rng = ReturnType<typeof rng>;

export interface Kit {
  W: number;
  H: number;
  fmt: PosterFormat;
  c: PosterContent;
  pal: Palette;
  f: FontPairing;
  I: number; // intensity 0..1
  seed: number;
  r: Rng;
  id: (s: string) => string;
  photo: string | null; // processed portrait data URL
  art: string | null; // AI artwork data URL (null = draw procedural artwork)
  mono: boolean; // newspaper-style: images in ink
}

export const F = {
  title: (f: FontPairing): FontSpec => ({ family: f.title, weight: f.titleWeight }),
  names: (f: FontPairing): FontSpec => ({ family: f.names, weight: f.namesWeight, italic: f.italic }),
  body: (f: FontPairing): FontSpec => ({ family: f.body, weight: f.bodyWeight }),
};

export const fs = fitSize;

interface TProps {
  x: number;
  y: number;
  children: string;
  font: FontSpec;
  size: number;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  ls?: number; // em
  maxW?: number;
  stroke?: string;
  sw?: number;
  rotate?: number;
  opacity?: number;
  upper?: boolean;
}

/** SVG text that optionally shrinks to fit maxW. */
export function T({ x, y, children, font, size, fill = "#000", anchor = "start", ls = 0, maxW, stroke, sw, rotate, opacity, upper }: TProps) {
  const text = upper ? children.toUpperCase() : children;
  if (!text) return null;
  const s = maxW ? Math.min(size, fitSize(text, font, maxW, size, 4, ls)) : size;
  return (
    <text
      x={x}
      y={y}
      fontFamily={`'${font.family}'`}
      fontWeight={font.weight ?? 400}
      fontStyle={font.italic ? "italic" : undefined}
      fontSize={s}
      fill={fill}
      textAnchor={anchor}
      letterSpacing={ls ? ls * s : undefined}
      stroke={stroke}
      strokeWidth={sw}
      strokeLinejoin="round"
      paintOrder={stroke ? "stroke" : undefined}
      opacity={opacity}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    >
      {text}
    </text>
  );
}

/** Stacked offset copies = the hand-painted 3D extrusion of a film title. */
export function Extrude({ depth, dx = 1, dy = 1, color, children }: { depth: number; dx?: number; dy?: number; color: string; children: (p: { dx: number; dy: number; fill?: string; shadow: boolean }) => ReactNode }) {
  const steps = Math.max(1, Math.round(depth));
  return (
    <g>
      {Array.from({ length: steps }, (_, i) => (
        <g key={i} transform={`translate(${(steps - i) * dx} ${(steps - i) * dy})`}>
          {children({ dx: (steps - i) * dx, dy: (steps - i) * dy, fill: color, shadow: true })}
        </g>
      ))}
      {children({ dx: 0, dy: 0, shadow: false })}
    </g>
  );
}

/* ---------- textures ---------- */

export function Defs({ k }: { k: Kit }) {
  const { id } = k;
  return (
    <defs>
      <filter id={id("grain")} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={k.seed % 97} stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.4 -1.15" />
      </filter>
      <filter id={id("grainW")} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={(k.seed % 97) + 1} stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.4 -1.2" />
      </filter>
      <filter id={id("stain")} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed={(k.seed % 50) + 3} />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.08  0 0 0 1.6 -0.75" />
      </filter>
      <filter id={id("soft")}>
        <feGaussianBlur stdDeviation={k.W / 90} />
      </filter>
      <radialGradient id={id("vignette")} cx="50%" cy="50%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#2a1608" stopOpacity="0.45" />
      </radialGradient>
      <pattern id={id("dots")} width={k.W / 70} height={k.W / 70} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx={k.W / 140} cy={k.W / 140} r={k.W / 380} fill={k.pal.ink} />
      </pattern>
    </defs>
  );
}

/** Print imperfection layer. `aged` adds paper staining and an edge burn. */
export function Grain({ k, amount = 1, aged = false, light = false }: { k: Kit; amount?: number; aged?: boolean; light?: boolean }) {
  const { W, H, id, I } = k;
  return (
    <g pointerEvents="none">
      {aged && <rect width={W} height={H} filter={`url(#${id("stain")})`} opacity={0.18 + I * 0.25} />}
      {aged && <rect width={W} height={H} fill={`url(#${id("vignette")})`} opacity={0.5 + I * 0.4} />}
      <rect
        width={W}
        height={H}
        filter={`url(#${id(light ? "grainW" : "grain")})`}
        opacity={(0.08 + I * 0.16) * amount}
      />
    </g>
  );
}

/* ---------- shapes ---------- */

export function archPath(x: number, y: number, w: number, h: number, pointed = true) {
  const cx = x + w / 2;
  const shoulder = y + w * 0.62;
  if (!pointed) return `M${x},${y + h} L${x},${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} L${x + w},${y + h} Z`;
  return `M${x},${y + h} L${x},${shoulder} C${x},${y + w * 0.22} ${cx - w * 0.18},${y + w * 0.12} ${cx},${y} C${cx + w * 0.18},${y + w * 0.12} ${x + w},${y + w * 0.22} ${x + w},${shoulder} L${x + w},${y + h} Z`;
}

export function tornRect(x: number, y: number, w: number, h: number, r: Rng, amp = 6) {
  const pts: string[] = [];
  const seg = (x1: number, y1: number, x2: number, y2: number) => {
    const n = Math.max(6, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const nx = -(y2 - y1), ny = x2 - x1;
      const len = Math.hypot(nx, ny);
      const o = r.range(-amp, amp);
      pts.push(`${x1 + (x2 - x1) * t + (nx / len) * o},${y1 + (y2 - y1) * t + (ny / len) * o}`);
    }
  };
  seg(x, y, x + w, y);
  seg(x + w, y, x + w, y + h);
  seg(x + w, y + h, x, y + h);
  seg(x, y + h, x, y);
  return "M" + pts.join(" L") + " Z";
}

export function Tape({ x, y, w, rot, color = "#f3ead2" }: { x: number; y: number; w: number; rot: number; color?: string }) {
  return (
    <rect x={x - w / 2} y={y - w * 0.16} width={w} height={w * 0.32} fill={color} opacity={0.78} transform={`rotate(${rot} ${x} ${y})`} />
  );
}

export function Barcode({ x, y, w, h, color, r }: { x: number; y: number; w: number; h: number; color: string; r: Rng }) {
  const bars: ReactNode[] = [];
  let cx = 0;
  let i = 0;
  while (cx < w) {
    const bw = r.pick([1, 1, 2, 3]) * (w / 90);
    if (i % 2 === 0) bars.push(<rect key={i} x={x + cx} y={y} width={bw} height={h} fill={color} />);
    cx += bw;
    i++;
  }
  return <g>{bars}</g>;
}

export function Punches({ k, color, r }: { k: Kit; color: string; r: number }) {
  const { W, H } = k;
  return (
    <g fill={color}>
      <circle cx={0} cy={0} r={r} />
      <circle cx={W} cy={0} r={r} />
      <circle cx={0} cy={H} r={r} />
      <circle cx={W} cy={H} r={r} />
    </g>
  );
}

export const sparklePath = (s: number) =>
  `M0,${-s} C${s * 0.12},${-s * 0.12} ${s * 0.12},${-s * 0.12} ${s},0 C${s * 0.12},${s * 0.12} ${s * 0.12},${s * 0.12} 0,${s} C${-s * 0.12},${s * 0.12} ${-s * 0.12},${s * 0.12} ${-s},0 C${-s * 0.12},${-s * 0.12} ${-s * 0.12},${-s * 0.12} 0,${-s} Z`;

export const heartPath = (s: number) =>
  `M0,${s * 0.35} C${-s * 0.1},${s * 0.22} ${-s},${-s * 0.1} ${-s * 0.5},${-s * 0.55} C${-s * 0.25},${-s * 0.78} 0,${-s * 0.6} 0,${-s * 0.32} C0,${-s * 0.6} ${s * 0.25},${-s * 0.78} ${s * 0.5},${-s * 0.55} C${s},${-s * 0.1} ${s * 0.1},${s * 0.22} 0,${s * 0.35} Z`;

export function starPath(s: number, n = 5, inner = 0.45) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const rr = i % 2 ? s * inner : s;
    pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`);
  }
  return "M" + pts.join(" L") + " Z";
}

/** A rosette badge with scalloped edge ("ONE NIGHT ONLY" / "EXTRA"). */
export function scallopPath(s: number, n = 18) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n;
    const rr = i % 2 ? s * 0.88 : s;
    pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`);
  }
  return "M" + pts.join(" L") + " Z";
}

/* ---------- botanical vocabulary ---------- */

export function FolkFlower({ x, y, s, rot = 0, petals = 6, c1, c2, c3 }: { x: number; y: number; s: number; rot?: number; petals?: number; c1: string; c2: string; c3: string }) {
  const petal = `M0,0 C${s * 0.42},${-s * 0.25} ${s * 0.38},${-s * 0.88} 0,${-s} C${-s * 0.38},${-s * 0.88} ${-s * 0.42},${-s * 0.25} 0,0 Z`;
  const inner = `M0,0 C${s * 0.2},${-s * 0.15} ${s * 0.18},${-s * 0.5} 0,${-s * 0.58} C${-s * 0.18},${-s * 0.5} ${-s * 0.2},${-s * 0.15} 0,0 Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: petals }, (_, i) => (
        <path key={i} d={petal} fill={c1} transform={`rotate(${(360 / petals) * i})`} />
      ))}
      {Array.from({ length: petals }, (_, i) => (
        <path key={`i${i}`} d={inner} fill={c2} opacity={0.9} transform={`rotate(${(360 / petals) * i + 180 / petals})`} />
      ))}
      <circle r={s * 0.24} fill={c3} />
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={`d${i}`} cx={Math.cos((i / 8) * Math.PI * 2) * s * 0.34} cy={Math.sin((i / 8) * Math.PI * 2) * s * 0.34} r={s * 0.04} fill={c3} />
      ))}
    </g>
  );
}

export function Leaf({ x, y, s, rot, c, vein }: { x: number; y: number; s: number; rot: number; c: string; vein?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0,0 C${s * 0.35},${-s * 0.2} ${s * 0.3},${-s * 0.8} 0,${-s} C${-s * 0.3},${-s * 0.8} ${-s * 0.35},${-s * 0.2} 0,0 Z`} fill={c} />
      {vein && <path d={`M0,0 L0,${-s * 0.9}`} stroke={vein} strokeWidth={s * 0.04} />}
    </g>
  );
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Screen-printed folk flowers: dense at the edges, thinning out around `clear`. */
export function FlowerField({ area, clear, r, colors, density = 1, size = 1, unit }: { area: Box; clear?: Box; r: Rng; colors: string[]; density?: number; size?: number; unit?: number }) {
  const items: ReactNode[] = [];
  const base = (unit ?? area.w) * 0.075 * size;
  const n = Math.round(((area.w * area.h) / (base * base * 3.2)) * density);
  for (let i = 0; i < n; i++) {
    const x = area.x + r.next() * area.w;
    const y = area.y + r.next() * area.h;
    if (clear && x > clear.x && x < clear.x + clear.w && y > clear.y && y < clear.y + clear.h) {
      if (!r.chance(0.08)) continue;
    }
    const s = base * r.range(0.55, 1.35);
    const kind = r.next();
    if (kind < 0.3) {
      items.push(<Leaf key={i} x={x} y={y} s={s * 1.3} rot={r.range(0, 360)} c={colors[3 % colors.length]} vein={colors[0]} />);
    } else {
      const ci = r.int(0, colors.length - 1);
      items.push(
        <FolkFlower
          key={i}
          x={x}
          y={y}
          s={s}
          rot={r.range(0, 60)}
          petals={r.pick([5, 6, 6, 8])}
          c1={colors[ci]}
          c2={colors[(ci + 1) % colors.length]}
          c3={colors[(ci + 2) % colors.length]}
        />,
      );
    }
  }
  return <g>{items}</g>;
}

export function Sunburst({ cx, cy, R, rays = 24, color, opacity = 1 }: { cx: number; cy: number; R: number; rays?: number; color: string; opacity?: number }) {
  const ps: string[] = [];
  for (let i = 0; i < rays; i++) {
    const a1 = (i / rays) * Math.PI * 2;
    const a2 = ((i + 0.5) / rays) * Math.PI * 2;
    ps.push(`M${cx},${cy} L${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R} L${cx + Math.cos(a2) * R},${cy + Math.sin(a2) * R} Z`);
  }
  return <path d={ps.join(" ")} fill={color} opacity={opacity} />;
}

/** A skyline of domes, chhatris and flat roofs, procedurally drawn. */
export function Skyline({ x, y, w, h, r, color }: { x: number; y: number; w: number; h: number; r: Rng; color: string }) {
  const parts: string[] = [];
  let cx = x;
  while (cx < x + w) {
    const bw = w * r.range(0.06, 0.16);
    const bh = h * r.range(0.3, 0.75);
    const top = y + h - bh;
    parts.push(`M${cx},${y + h} L${cx},${top} L${cx + bw},${top} L${cx + bw},${y + h} Z`);
    const roof = r.next();
    if (roof < 0.45) {
      const dr = bw * r.range(0.32, 0.48);
      const dcx = cx + bw / 2;
      parts.push(
        `M${dcx - dr},${top} C${dcx - dr},${top - dr * 1.25} ${dcx - dr * 0.2},${top - dr * 1.4} ${dcx},${top - dr * 1.9} C${dcx + dr * 0.2},${top - dr * 1.4} ${dcx + dr},${top - dr * 1.25} ${dcx + dr},${top} Z`,
      );
      parts.push(`M${dcx - 1.2},${top - dr * 1.9} L${dcx + 1.2},${top - dr * 1.9} L${dcx},${top - dr * 2.3} Z`);
    } else if (roof < 0.75) {
      // chhatri: pillared pavilion
      const pw = bw * 0.7;
      const px = cx + (bw - pw) / 2;
      parts.push(`M${px},${top} L${px},${top - pw * 0.4} L${px + pw},${top - pw * 0.4} L${px + pw},${top} Z`);
      parts.push(`M${px - pw * 0.08},${top - pw * 0.4} Q${px + pw / 2},${top - pw * 1.05} ${px + pw * 1.08},${top - pw * 0.4} Z`);
    } else {
      // crenellation
      const n = 5;
      for (let i = 0; i < n; i += 2) parts.push(`M${cx + (bw / n) * i},${top} l0,${-bw * 0.12} l${bw / n},0 l0,${bw * 0.12} Z`);
    }
    cx += bw * r.range(0.85, 1.05);
  }
  return <path d={parts.join(" ")} fill={color} />;
}

/** Folk-art parrot facing right, origin at its feet. */
export function Parrot({ x, y, s, flip = false, body, wing, beak, eye = "#111" }: { x: number; y: number; s: number; flip?: boolean; body: string; wing: string; beak: string; eye?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s / 100 : s / 100} ${s / 100})`}>
      <path d="M-10,0 C-40,30 -70,70 -78,110 L-62,108 C-50,78 -30,48 -4,18 Z" fill={wing} />
      <path d="M-6,8 C-34,40 -50,82 -50,118 L-38,116 C-32,84 -16,50 6,20 Z" fill={body} />
      <path d="M0,0 C-30,-20 -34,-70 -6,-96 C14,-114 40,-110 50,-92 C58,-76 52,-58 40,-44 C30,-26 22,-8 0,0 Z" fill={body} />
      <path d="M-14,-24 C-30,-44 -26,-74 -6,-86 C2,-60 0,-40 -14,-24 Z" fill={wing} />
      <path d="M-20,-10 C-24,-34 -10,-60 12,-66 C4,-40 -2,-22 -20,-10 Z" fill={wing} opacity={0.8} />
      <path d="M44,-94 C62,-96 74,-84 70,-66 C66,-74 58,-78 52,-76 Z" fill={beak} />
      <path d="M50,-78 C58,-74 62,-68 62,-62 C56,-66 50,-68 46,-70 Z" fill={beak} opacity={0.85} />
      <circle cx={32} cy={-86} r={6} fill="#fff" />
      <circle cx={33} cy={-86} r={3.4} fill={eye} />
      <path d="M8,-62 C20,-60 34,-62 44,-70" stroke={beak} strokeWidth={4} fill="none" />
      <path d="M-4,0 L-8,10 M6,-2 L6,10" stroke={beak} strokeWidth={4} />
    </g>
  );
}

/** A photographic-feeling lotus built from gradient petals. */
export function Lotus({ k, x, y, s, rot = 0, tint, leaf }: { k: Kit; x: number; y: number; s: number; rot?: number; tint: string; leaf?: string }) {
  const g = k.id(`lotus${Math.round(x)}${Math.round(y)}`);
  const petal = (len: number, wid: number) =>
    `M0,0 C${wid},${-len * 0.25} ${wid * 0.8},${-len * 0.8} 0,${-len} C${-wid * 0.8},${-len * 0.8} ${-wid},${-len * 0.25} 0,0 Z`;
  const back = [-70, -42, -14, 14, 42, 70];
  const front = [-50, -22, 0, 22, 50];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 100})`}>
      <defs>
        <linearGradient id={g} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor={tint} stopOpacity="0.75" />
          <stop offset="1" stopColor={tint} />
        </linearGradient>
        <linearGradient id={`${g}l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={leaf ?? "#7fa7d9"} />
        </linearGradient>
      </defs>
      {leaf && (
        <>
          <path d={petal(120, 46)} fill={`url(#${g}l)`} transform="rotate(-105) translate(0 10)" opacity={0.95} />
          <path d={petal(105, 40)} fill={`url(#${g}l)`} transform="rotate(-130) translate(0 6)" opacity={0.85} />
        </>
      )}
      {back.map((a) => (
        <path key={a} d={petal(92, 30)} fill={`url(#${g})`} transform={`rotate(${a})`} stroke={tint} strokeOpacity={0.35} strokeWidth={1.2} />
      ))}
      {front.map((a) => (
        <path key={`f${a}`} d={petal(70, 26)} fill={`url(#${g})`} transform={`rotate(${a}) translate(0 6)`} stroke={tint} strokeOpacity={0.45} strokeWidth={1.2} />
      ))}
      <ellipse cx={0} cy={-18} rx={14} ry={9} fill="#f2c94c" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={-18} x2={Math.cos((i / 12) * Math.PI * 2) * 16} y2={-18 + Math.sin((i / 12) * Math.PI * 2) * 10} stroke="#d9a21b" strokeWidth={1.4} />
      ))}
    </g>
  );
}

/** A full garden rose, for dense collage clusters. */
export function Rose({ x, y, s, c, dark }: { x: number; y: number; s: number; c: string; dark: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={s} fill={c} />
      {[0.82, 0.62, 0.44, 0.28].map((t, i) => (
        <path
          key={t}
          d={`M${-s * t},0 A${s * t},${s * t} 0 1 1 ${s * t * 0.4},${s * t * 0.9}`}
          fill="none"
          stroke={dark}
          strokeOpacity={0.35 + i * 0.12}
          strokeWidth={s * 0.07}
          transform={`rotate(${i * 67})`}
          strokeLinecap="round"
        />
      ))}
      <circle r={s * 0.12} fill={dark} opacity={0.5} />
    </g>
  );
}

/** Dense botanical bouquet: roses, folk flowers, leaves — the collage-cover bloom. */
export function Bloom({ cx, cy, rx, ry, r, colors, dark, n = 26 }: { cx: number; cy: number; rx: number; ry: number; r: Rng; colors: string[]; dark: string; n?: number }) {
  const items: { y: number; el: ReactNode }[] = [];
  for (let i = 0; i < n; i++) {
    const a = r.range(0, Math.PI * 2);
    const d = Math.sqrt(r.next());
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const s = rx * r.range(0.13, 0.24);
    const kind = r.next();
    const c = r.pick(colors);
    let el: ReactNode;
    if (kind < 0.25) el = <Leaf key={i} x={x} y={y} s={s * 1.6} rot={r.range(0, 360)} c={dark} vein={c} />;
    else if (kind < 0.65) el = <Rose key={i} x={x} y={y} s={s} c={c} dark={dark} />;
    else el = <FolkFlower key={i} x={x} y={y} s={s * 1.1} rot={r.range(0, 60)} petals={r.pick([5, 6, 8])} c1={c} c2="#fff8ec" c3={dark} />;
    items.push({ y, el });
  }
  items.sort((p, q) => p.y - q.y);
  return <g>{items.map((i) => i.el)}</g>;
}

/** Render either the AI artwork or the procedural fallback into a box. */
export function ArtImage({ k, box, clip, opacity = 1 }: { k: Kit; box: Box; clip?: string; opacity?: number }) {
  if (!k.art) return null;
  return (
    <image
      href={k.art}
      x={box.x}
      y={box.y}
      width={box.w}
      height={box.h}
      preserveAspectRatio="xMidYMid slice"
      clipPath={clip}
      opacity={opacity}
    />
  );
}

export function PhotoImage({ k, box, clip }: { k: Kit; box: Box; clip?: string }) {
  if (!k.photo) return null;
  return <image href={k.photo} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="xMidYMid slice" clipPath={clip} />;
}

/** Lines of the schedule, used by layouts that have room for an itinerary. */
export function scheduleLines(c: PosterContent, max = 5) {
  return c.schedule.slice(0, max).map((e) => ({
    name: e.name,
    when: [e.date ? shortDate(e.date) : "", e.time].filter(Boolean).join(" · "),
    where: e.venue,
  }));
}

function shortDate(d: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return d;
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m[2]) - 1];
  return `${Number(m[3])} ${mon}`;
}

/** Title strings for this asset: names, or a featured word with names demoted. */
export function titleParts(c: PosterContent) {
  if (c.headline) return { big: [c.headline], small: `${c.a} & ${c.b}`, isNames: false };
  if (c.feature) return { big: [c.feature], small: `${c.a} & ${c.b}`, isNames: false };
  return { big: [c.a, c.b], small: "", isNames: true };
}

export const tall = (k: Kit) => k.H / k.W; // 1 (square) .. 1.78 (story)

export interface Line {
  text: string;
  font: FontSpec;
  native: boolean;
}

/**
 * The giant lines for this asset and the demoted line beneath them.
 * Native-led posters use the couple's own native-script names when given.
 */
export function headline(k: Kit, latin: FontSpec): { lines: Line[]; sub: string } {
  const { c } = k;
  const nf: FontSpec = { family: c.native.font, weight: c.native.weight };
  const big = c.headline || c.feature;
  if (big) return { lines: [{ text: big, font: latin, native: false }], sub: `${c.a} & ${c.b}` };
  if (c.native.led && c.native.a && c.native.b)
    return {
      lines: [
        { text: c.native.a, font: nf, native: true },
        { text: c.native.b, font: nf, native: true },
      ],
      sub: `${c.a} & ${c.b}`,
    };
  return {
    lines: [
      { text: c.a, font: latin, native: false },
      { text: c.b, font: latin, native: false },
    ],
    sub: "",
  };
}

export const nativeSpec = (k: Kit): FontSpec => ({ family: k.c.native.font, weight: k.c.native.weight });

/** Hand-painted extruded title text. */
export function ExtText({ x, y, text, font, size, fill, stroke, sw = 0, shadow, depth, step = 1, anchor = "middle", ls = 0 }: { x: number; y: number; text: string; font: FontSpec; size: number; fill: string; stroke?: string; sw?: number; shadow: string; depth: number; step?: number; anchor?: "start" | "middle" | "end"; ls?: number }) {
  const n = Math.max(1, Math.round(depth / step));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <T key={i} x={x + (n - i) * step} y={y + (n - i) * step} font={font} size={size} fill={shadow} stroke={stroke ? shadow : undefined} sw={sw} anchor={anchor} ls={ls}>
          {text}
        </T>
      ))}
      <T x={x} y={y} font={font} size={size} fill={fill} stroke={stroke} sw={sw} anchor={anchor} ls={ls}>
        {text}
      </T>
    </g>
  );
}
