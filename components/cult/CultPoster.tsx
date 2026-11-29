"use client";

import { forwardRef, useEffect, useId, useState, type ReactNode } from "react";
import { Barcode, FlowerField, FolkFlower, Grain, Defs, Lotus, Bloom, Rose, T, heartPath, starPath, type Kit } from "@/components/poster/kit";
import { cultTemplate, type CultData, type CultTemplateId } from "@/lib/cult";
import { buildContent } from "@/lib/poster/content";
import { useCutoutOf, useHeads, useTreatedCutout } from "@/lib/photo-cutout";
import { ascent, fitSize, measure, useFontsReady, type FontSpec } from "@/lib/poster/measure";
import { createProject } from "@/lib/project";
import { fmtDate, rng } from "@/lib/util";

type Trimmed = { src: string; w: number; h: number };
const trimCache = new Map<string, Promise<Trimmed>>();

/** Crops a transparent PNG to its visible pixels so the subject can sit exactly on the poster's bottom edge. */
function trim(src: string): Promise<Trimmed> {
  const key = `${src.length}|${src.slice(-48)}`;
  let p = trimCache.get(key);
  if (!p) {
    p = new Promise<Trimmed>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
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
        if (x1 < 0) return resolve({ src, w: width, h: height });
        const w = x1 - x0 + 1, h = y1 - y0 + 1;
        const out = document.createElement("canvas");
        out.width = w;
        out.height = h;
        out.getContext("2d")!.drawImage(c, x0, y0, w, h, 0, 0, w, h);
        resolve({ src: out.toDataURL("image/png"), w, h });
      };
      img.onerror = reject;
      img.src = src;
    });
    trimCache.set(key, p);
  }
  return p;
}

function useTrimmed(src: string | null) {
  const [t, setT] = useState<Trimmed | null>(null);
  useEffect(() => {
    let alive = true;
    setT(null);
    if (src) trim(src).then((r) => alive && setT(r)).catch(() => alive && setT(null));
    return () => {
      alive = false;
    };
  }, [src]);
  return t;
}

/** Pick a face that actually has the glyphs for whatever script the title is typed in. */
function scriptFont(text: string, latin: FontSpec, devanagari: FontSpec): FontSpec {
  const ch = [...text].find((c) => (c.codePointAt(0) ?? 0) > 0x7f)?.codePointAt(0) ?? 0;
  if (ch >= 0x0900 && ch <= 0x097f) return devanagari;
  const baloo: [number, string][] = [
    [0x0980, "Baloo Da 2"],
    [0x0a00, "Baloo Paaji 2"],
    [0x0a80, "Baloo Bhai 2"],
    [0x0b80, "Baloo Thambi 2"],
    [0x0c00, "Baloo Tammudu 2"],
    [0x0c80, "Baloo Tamma 2"],
    [0x0d00, "Baloo Chettan 2"],
  ];
  for (const [start, fam] of baloo) if (ch >= start && ch < start + 0x80) return { family: fam, weight: 800 };
  return latin;
}

const isLatin = (s: string) => ![...s].some((c) => (c.codePointAt(0) ?? 0) > 0x24f);

/** A title stretched vertically to fill a cap-height box — the tall-letter magazine look. */
function stretch(text: string, font: FontSpec, maxW: number, capH: number, syMax: number) {
  let size = fitSize(text, font, maxW, 2000, 4);
  const ratio = ascent(text, font, 100) / 100;
  if (size * ratio > capH) size = capH / ratio;
  const sy = Math.max(1, Math.min(syMax, capH / (size * ratio)));
  return { size, sy, cap: size * ratio * sy, width: measure(text, font, size) };
}

function Stretched({ text, font, cx, top, m, fill }: { text: string; font: FontSpec; cx: number; top: number; m: ReturnType<typeof stretch>; fill: string }) {
  return (
    <text
      transform={`translate(${cx} ${top + m.cap}) scale(1 ${m.sy})`}
      textAnchor="middle"
      fontFamily={`'${font.family}'`}
      fontWeight={font.weight ?? 400}
      fontSize={m.size}
      fill={fill}
    >
      {text}
    </text>
  );
}

function wrap(text: string, maxChars: number, maxLines: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + w).length <= maxChars) lines[lines.length - 1] = last + " " + w;
    else lines.push(w);
  }
  if (lines.length > maxLines) lines.splice(maxLines - 1, lines.length, lines.slice(maxLines - 1).join(" "));
  return lines;
}

interface Props {
  data: CultData;
  template?: CultTemplateId;
  className?: string;
}

/** Fixed-layout renderer for the three reference templates. All text is live SVG from the couple's input. */
export const CultPoster = forwardRef<SVGSVGElement, Props>(function CultPoster({ data, template, className }, ref) {
  const tpl = template ?? data.template;
  const T0 = cultTemplate(tpl);
  const kind = T0.kind;
  const { w: W, h: H } = T0.size;
  const u = W / 100;
  const rid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // Cult templates — subject: the couple's REAL photo cut out in the browser (faces untouched) when
  // they gave one; otherwise an AI-drawn fictional couple. Decoration around a real photo is AI or drawn.
  const real = kind === "cult" && !!data.photoCut;
  const treated = useTreatedCutout(real ? data.photoCut : null, tpl === "stri" ? "colour" : tpl === "pyaar" ? "sepia" : "bw");
  const cutRaw = kind !== "cult" ? null : real ? treated : data.cutouts[tpl]?.image ?? null;
  const trimmed = useTrimmed(cutRaw);
  const cut = cutRaw ? trimmed : null;
  const decorRaw = real ? data.decor[tpl]?.image ?? null : null;
  const decorT = useTrimmed(decorRaw);
  const decor = decorRaw ? decorT : null;
  // Frame templates: one full-canvas ornamental image (AI) behind the type.
  const frameArt = kind === "frame" ? data.decor[tpl]?.image ?? null : null;
  // Photo card: the couple's own photo, or an AI fictional scene; the cut-out gives the sticker outline.
  const scene = kind === "photo" ? data.photo ?? data.cutouts[tpl]?.image ?? null : null;
  const sceneTreated = useTreatedCutout(scene, "colour");
  // whole figures, turbans and veils included, for the sticker outline and name placement
  const sceneCut = useCutoutOf(kind === "photo" ? scene : null, { accessories: true });
  const sceneCutTreated = useTreatedCutout(sceneCut, "colour");
  const heads = useHeads(sceneCut);
  const waiting = (real && !cut) || (!!decorRaw && !decorT) || (!!scene && !sceneTreated);

  const a = data.p1.trim() || "Partner One";
  const b = data.p2.trim() || "Partner Two";
  const titleRaw = data.title.trim() || `${a} & ${b}`;
  const date = data.date ? fmtDate(data.date, "long") : "Date to be announced";
  const place = data.place.trim();

  const ready = useFontsReady([
    { family: "Big Shoulders Display", weight: 800 },
    { family: "Instrument Serif" },
    { family: "Space Grotesk", weight: 700 },
    { family: "Yatra One", sample: titleRaw + "अ" },
    { family: "Teko", weight: 700, sample: titleRaw },
    { family: "Anton" },
    { family: "Old Standard TT", weight: 700 },
    { family: "Cinzel", weight: 400 },
    { family: "Cinzel", weight: 600 },
    { family: "Caveat", weight: 700 },
    { family: "Cormorant Garamond", weight: 600 },
    { family: "Cormorant Garamond", weight: 500, italic: true },
    ...(!isLatin(titleRaw) ? [{ family: scriptFont(titleRaw, { family: "Anton" }, { family: "Teko", weight: 700 }).family, weight: 800, sample: titleRaw }] : []),
  ]);

  // A minimal Kit so the shared texture/ornament primitives can be reused.
  const kit: Kit = {
    W,
    H,
    fmt: "poster",
    c: buildContent(createProject()),
    pal: { name: "", paper: "#000", ink: "#111", accent: "#000", pop: "#000", pop2: "#000" },
    f: { name: "", title: "Anton", titleWeight: 400, names: "Anton", namesWeight: 400, body: "Old Standard TT", bodyWeight: 700 },
    I: 0.55,
    seed: 17,
    r: rng(17),
    id: (s) => `${rid}${s}`,
    photo: null,
    art: null,
    mono: false,
  };

  let body: ReactNode = null;
  if (ready) {
    if (tpl === "golden-era") body = goldenEra();
    else if (tpl === "pyaar") body = pyaar();
    else if (tpl === "stri") body = stri();
    else if (tpl === "celestial") body = celestial();
    else if (tpl === "polaroid") body = polaroid();
    else body = couture();
  }

  /** Subject sits on the bottom edge, as large as the box allows, aligned horizontally by alignX. */
  function cutout(box: { x: number; y: number; w: number; h: number }, alignX = 0.5) {
    if (!cut) return null;
    const sc = Math.min(box.w / cut.w, box.h / cut.h);
    const w = cut.w * sc;
    const h = cut.h * sc;
    return <image href={cut.src} x={box.x + (box.w - w) * alignX} y={H - h} width={w} height={h} />;
  }

  /** Decoration image fitted into a box (centred), e.g. the lotus or the flower arch. */
  function decorIn(box: { x: number; y: number; w: number; h: number }, alignY = 0.5) {
    if (!decor) return null;
    const sc = Math.min(box.w / decor.w, box.h / decor.h);
    const w = decor.w * sc;
    const h = decor.h * sc;
    return <image href={decor.src} x={box.x + (box.w - w) / 2} y={box.y + (box.h - h) * alignY} width={w} height={h} />;
  }

  /* ---------- Golden Era: cobalt cover, tall title, B&W portrait over the letters ---------- */
  function goldenEra() {
    const bg = "#1254D8";
    const text = isLatin(titleRaw) ? titleRaw.toUpperCase() : titleRaw;
    const font = scriptFont(text, { family: "Big Shoulders Display", weight: 800 }, { family: "Teko", weight: 700 });
    const maxW = Math.min(W * 0.84, Math.max(W * 0.5, [...text].length * W * 0.068));
    const top = H * 0.06;
    const m = stretch(text, font, maxW, H * 0.32, 6);
    const cx = W * 0.48;
    const right = cx + m.width / 2;
    return (
      <g>
        <rect width={W} height={H} fill={bg} />
        <T x={cx} y={H * 0.047} font={{ family: "Instrument Serif" }} size={3.7 * u} fill="#fff" anchor="middle" maxW={W * 0.7}>
          {data.tagline.trim() || "The Wedding Of A Golden Era"}
        </T>
        <Stretched text={text} font={font} cx={cx} top={top} m={m} fill="#fff" />
        <T x={Math.min(right + 2.2 * u, W - 3 * u)} y={top + m.cap * 0.42} font={{ family: "Space Grotesk", weight: 700 }} size={2.2 * u} fill="#fff" rotate={90} ls={0.04} upper maxW={m.cap * 0.56}>
          {[date, place].filter(Boolean).join(" · ")}
        </T>
        {cut && cutout({ x: W * 0.02, y: H * 0.25, w: W * 0.98, h: H * 0.75 }, 0.62)}
        {/* the lotus: part of the AI couple image, or layered in front of a real photo */}
        {(real || !cut) &&
          (decor ? decorIn({ x: -W * 0.02, y: H * 0.4, w: W * 0.42, h: H * 0.34 }) : <Lotus k={kit} x={W * 0.2} y={H * 0.64} s={W * 0.32} rot={-10} tint="#E58BB0" leaf="#8DB4E8" />)}
        <Grain k={kit} amount={0.55} />
      </g>
    );
  }

  /* ---------- Pyaar: vintage film poster on mustard paper with folk flowers ---------- */
  function pyaar() {
    const ink = "#3A1F12";
    const red = "#B3211C";
    const font = scriptFont(titleRaw, { family: "Yatra One" }, { family: "Yatra One" });
    const credFont = scriptFont(`${a}${b}`, { family: "Yatra One" }, { family: "Yatra One" });
    // Short titles sit left with the tagline beside them (as in the reference); long ones use the full width.
    const side = measure(titleRaw, font, H * 0.19) <= W * 0.64;
    const tSize = fitSize(titleRaw, font, side ? W * 0.64 : W * 0.86, H * 0.19);
    const tcx = side ? W * 0.41 : W * 0.5;
    const tBase = H * 0.16 + tSize * 0.66;
    const tag = side ? wrap(data.tagline.trim() || "Love, now showing", 13, 3) : [data.tagline.trim() || "Love, now showing"];
    const tagSize = Math.min(3.6 * u, ...tag.map((l) => fitSize(l, font, side ? W * 0.2 : W * 0.6, 3.6 * u)));
    const tagY = side ? H * 0.18 : tBase + tagSize * 1.5;
    const r = rng(41);
    return (
      <g>
        <Defs k={kit} />
        <rect width={W} height={H} fill="#E6AE47" />
        <FlowerField
          area={{ x: -W * 0.06, y: -H * 0.04, w: W * 1.12, h: H * 1.08 }}
          clear={{ x: W * 0.03, y: H * 0.02, w: W * 0.94, h: H * 0.28 }}
          r={r}
          colors={["#D9452B", "#4C83C3", "#F2E3C3", "#3E7C67"]}
          density={1.05}
          size={1.35}
          unit={W}
        />
        <T x={W * 0.075} y={H * 0.062} font={credFont} size={4.2 * u} fill={ink} maxW={W * 0.5}>
          {`${a} · ${b}`}
        </T>
        <g>
          <line x1={W * 0.1} x2={W * 0.2} y1={H * 0.083} y2={H * 0.083} stroke={ink} strokeWidth={u * 0.25} />
          <FolkFlower x={W * 0.225} y={H * 0.083} s={u * 1.1} petals={6} c1={ink} c2={ink} c3="#E6AE47" />
          <line x1={W * 0.25} x2={W * 0.35} y1={H * 0.083} y2={H * 0.083} stroke={ink} strokeWidth={u * 0.25} />
        </g>
        <T x={W * 0.075} y={H * 0.11} font={{ family: "Old Standard TT", weight: 700 }} size={2.2 * u} fill={ink} upper ls={0.08} maxW={W * 0.55}>
          {[date, place].filter(Boolean).join(" · ")}
        </T>
        <g transform={`rotate(-2 ${tcx} ${tBase})`}>
          <T x={tcx + u * 0.9} y={tBase + u * 0.9} font={font} size={tSize} fill="#5A160F" anchor="middle" opacity={0.45}>
            {titleRaw}
          </T>
          <T x={tcx} y={tBase} font={font} size={tSize} fill={red} anchor="middle" stroke="#F0D59C" sw={u * 0.35}>
            {titleRaw}
          </T>
        </g>
        {tag.map((l, i) => (
          <T key={i} x={W * 0.93} y={tagY + i * tagSize * 1.25} font={font} size={tagSize} fill={ink} anchor="end">
            {l}
          </T>
        ))}
        {cut && cutout({ x: W * 0.02, y: H * 0.3, w: W * 0.96, h: H * 0.7 })}
        <FolkFlower x={W * 0.07} y={H * 0.95} s={W * 0.09} petals={6} c1="#D9452B" c2="#F2E3C3" c3="#4C83C3" />
        <FolkFlower x={W * 0.2} y={H * 0.99} s={W * 0.065} petals={8} c1="#4C83C3" c2="#F2E3C3" c3="#D9452B" />
        <FolkFlower x={W * 0.03} y={H * 0.82} s={W * 0.05} petals={5} c1="#F2E3C3" c2="#D9452B" c3="#3E7C67" />
        <Grain k={kit} aged amount={1.1} />
      </g>
    );
  }

  /* ---------- Stri: deep red, mustard slab title, couple framed by a flower arch ---------- */
  function stri() {
    const red = "#A8251E";
    const gold = "#D9A23B";
    const cream = "#EBCB9A";
    const text = isLatin(titleRaw) ? titleRaw.toUpperCase() : titleRaw;
    const font = scriptFont(text, { family: "Anton" }, { family: "Teko", weight: 700 });
    const top = H * 0.11;
    const m = stretch(text, font, W * 0.76, H * 0.26, 1.9);
    return (
      <g>
        <rect width={W} height={H} fill={red} />
        <T x={W / 2} y={H * 0.085} font={{ family: "Old Standard TT", weight: 700 }} size={2.7 * u} fill={cream} anchor="middle" ls={0.06} upper maxW={W * 0.76}>
          {data.tagline.trim() || "A celebration of eternal love"}
        </T>
        <Stretched text={text} font={font} cx={W / 2} top={top} m={m} fill={gold} />
        {/* flower arch behind the couple: part of the AI couple image, or layered behind a real photo */}
        {(real || !cut) &&
          (decor ? (
            decorIn({ x: W * 0.02, y: H * 0.26, w: W * 0.96, h: H * 0.5 }, 0)
          ) : (
            <Bloom cx={W / 2} cy={H * 0.5} rx={W * 0.5} ry={H * 0.17} r={rng(7)} colors={["#C2185B", "#F4E3E3", "#E59AB0", "#F2C14E", "#7A9CC6"]} dark="#2F4F2F" n={36} />
          ))}
        {cut && cutout({ x: W * 0.04, y: H * 0.36, w: W * 0.92, h: H * 0.64 })}
        <T x={W / 2} y={H * 0.955} font={{ family: "Old Standard TT", weight: 700 }} size={2.5 * u} fill={cream} stroke="#5a120e" sw={u * 0.5} anchor="middle" ls={0.1} upper maxW={W * 0.8}>
          {[date, place].filter(Boolean).join(" · ")}
        </T>
        <g fill={gold}>
          <circle cx={0} cy={0} r={4.5 * u} />
          <circle cx={W} cy={0} r={4.5 * u} />
          <circle cx={0} cy={H} r={4.5 * u} />
          <circle cx={W} cy={H} r={4.5 * u} />
        </g>
        <g transform={`translate(${W * 0.975} ${H * 0.78}) rotate(90)`}>
          <rect x={-u * 0.5} y={-u * 0.5} width={12 * u} height={3 * u} fill="#f3eee4" opacity={0.9} />
          <Barcode x={0} y={0} w={11 * u} h={2 * u} color="#222" r={rng(3)} />
        </g>
        <Grain k={kit} amount={0.6} />
      </g>
    );
  }

  /* ---------- Celestial Garden: olive paper, gold ornaments, centred fine serif ---------- */
  function celestial() {
    const gold = "#F1DE9A";
    const serif = { family: "Cinzel", weight: 400 };
    const A = isLatin(a) ? a.toUpperCase() : a;
    const B = isLatin(b) ? b.toUpperCase() : b;
    const nameS = Math.min(fitSize(A, serif, W * 0.56, 11 * u), fitSize(B, serif, W * 0.56, 11 * u));
    const kick = wrap(data.title.trim() ? data.title.trim().toUpperCase() : "TOGETHER WITH THEIR FAMILIES", 22, 2);
    const invite = wrap((data.tagline.trim() || T0.defaultTagline).toUpperCase(), 30, 2);
    const fan = (cx: number, cy: number, R: number, a0: number, a1: number, n: number) => {
      const rays: ReactNode[] = [];
      for (let i = 0; i < n; i++) {
        const t0 = a0 + ((a1 - a0) * i) / n;
        const t1 = t0 + (a1 - a0) / n / 2;
        rays.push(<path key={i} d={`M${cx},${cy} L${cx + Math.cos(t0) * R},${cy + Math.sin(t0) * R} L${cx + Math.cos(t1) * R},${cy + Math.sin(t1) * R} Z`} fill="#D9B65A" />);
      }
      return (
        <g>
          <path d={`M${cx},${cy} L${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} A${R},${R} 0 0 1 ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R} Z`} fill="#5E6E33" />
          {rays}
          <path d={`M${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} A${R},${R} 0 0 1 ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`} fill="none" stroke="#E8CC78" strokeWidth={u * 0.8} />
        </g>
      );
    };
    const compass = (x: number, y: number, s: number) => (
      <g transform={`translate(${x} ${y})`} fill="#E3C46E">
        <path d={starPath(s, 4, 0.16)} />
        <path d={starPath(s * 0.55, 4, 0.2)} transform="rotate(45)" />
      </g>
    );
    const petals = (x: number, y: number, s: number, rot: number) => (
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        {[-50, -20, 10, 40].map((r) => (
          <ellipse key={r} cx={0} cy={-s * 0.5} rx={s * 0.32} ry={s * 0.55} fill="#7E5E92" stroke="#B9A1CC" strokeWidth={u * 0.2} transform={`rotate(${r})`} opacity={0.95} />
        ))}
      </g>
    );
    const cloud = (x: number, y: number, s: number) => (
      <g transform={`translate(${x} ${y})`} fill="#E9C873" stroke="#B88A33" strokeWidth={u * 0.25}>
        {[[-0.6, 0.1, 0.42], [0, -0.15, 0.55], [0.62, 0.08, 0.42], [0.2, 0.3, 0.38], [-0.25, 0.32, 0.36]].map(([dx, dy, r], i) => (
          <circle key={i} cx={dx * s} cy={dy * s} r={r * s} />
        ))}
      </g>
    );
    return (
      <g>
        <Defs k={kit} />
        <defs>
          <radialGradient id={kit.id("olive")} cx="50%" cy="48%" r="70%">
            <stop offset="0" stopColor="#7F8F46" />
            <stop offset="1" stopColor="#5D6D31" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${kit.id("olive")})`} />
        {frameArt ? (
          <image href={frameArt} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
        ) : (
          <g>
            {fan(0, 0, W * 0.2, 0, Math.PI / 2, 16)}
            {fan(W, 0, W * 0.2, Math.PI / 2, Math.PI, 16)}
            {fan(W / 2, H, W * 0.34, Math.PI, Math.PI * 2, 26)}
            {petals(W * 0.08, H * 0.92, W * 0.2, 40)}
            {petals(W * 0.92, H * 0.9, W * 0.2, -40)}
            {petals(W * 0.18, H * 0.04, W * 0.14, 160)}
            {petals(W * 0.82, H * 0.04, W * 0.14, -160)}
            {cloud(W * 0.2, H * 0.17, W * 0.1)}
            {cloud(W * 0.8, H * 0.17, W * 0.1)}
            {cloud(W * 0.06, H * 0.68, W * 0.09)}
            {cloud(W * 0.18, H * 0.97, W * 0.09)}
            {cloud(W * 0.86, H * 0.98, W * 0.09)}
            {compass(W / 2, H * 0.16, W * 0.06)}
            {compass(W * 0.82, H * 0.8, W * 0.05)}
          </g>
        )}
        {kick.map((l, i) => (
          <T key={`k${i}`} x={W / 2} y={H * 0.27 + i * 4.4 * u} font={serif} size={3.3 * u} fill={gold} anchor="middle" ls={0.02} maxW={W * 0.5}>
            {l}
          </T>
        ))}
        <T x={W / 2} y={H * 0.445} font={serif} size={nameS} fill={gold} anchor="middle">
          {A}
        </T>
        <T x={W / 2} y={H * 0.445 + nameS * 0.55} font={serif} size={2.3 * u} fill={gold} anchor="middle" ls={0.08}>
          AND
        </T>
        <T x={W / 2} y={H * 0.445 + nameS * 1.45} font={serif} size={nameS} fill={gold} anchor="middle">
          {B}
        </T>
        {invite.map((l, i) => (
          <T key={`i${i}`} x={W / 2} y={H * 0.63 + i * 4.4 * u} font={serif} size={(i === invite.length - 1 ? 3.4 : 3) * u} fill={gold} anchor="middle" maxW={W * 0.56}>
            {l}
          </T>
        ))}
        <T x={W / 2} y={H * 0.63 + invite.length * 4.4 * u + 2 * u} font={serif} size={2.3 * u} fill={gold} anchor="middle" ls={0.1} upper maxW={W * 0.52} opacity={0.9}>
          {[date, place].filter(Boolean).join(" · ")}
        </T>
        <Grain k={kit} amount={0.7} />
      </g>
    );
  }

  /* ---------- Save the Date: the photo on a cream card, sticker outline, handwritten names ---------- */
  function polaroid() {
    const ink = "#3B302A";
    // Window shaped like a 2:3 portrait photo so a typical snapshot isn't cropped above the heads.
    const box = { x: W * 0.035, y: W * 0.035, w: W * 0.93, h: H * 0.81 };
    const serif = { family: "Cormorant Garamond", weight: 600 };
    const hand = { family: "Caveat", weight: 700 };
    // map normalised image coords (from the cut-out) into the photo window ("slice" fit)
    const map = (nx: number, ny: number) => {
      if (!heads) return { x: 0, y: 0 };
      const sc = Math.max(box.w / heads.w, box.h / heads.h);
      return { x: box.x + (box.w - heads.w * sc) / 2 + nx * heads.w * sc, y: box.y + (box.h - heads.h * sc) / 2 + ny * heads.h * sc };
    };
    const spots = heads && heads.heads.length >= 2 ? heads.heads.map((h) => map(h.x, h.y)) : [{ x: W * 0.36, y: H * 0.2 }, { x: W * 0.64, y: H * 0.24 }];
    const names = [a, b];
    const dParts = data.date ? (() => {
      const d = new Date(data.date + "T00:00:00");
      const day = d.getDate();
      const suf = day % 10 === 1 && day !== 11 ? "ST" : day % 10 === 2 && day !== 12 ? "ND" : day % 10 === 3 && day !== 13 ? "RD" : "TH";
      return { day: String(day), suf, rest: `${["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][d.getMonth()]} ${d.getFullYear()}` };
    })() : null;
    const ty = box.y + box.h + 8.6 * u;
    const titleOverride = data.title.trim();
    return (
      <g>
        <defs>
          <clipPath id={kit.id("pw")}>
            <rect x={box.x} y={box.y} width={box.w} height={box.h} />
          </clipPath>
          <filter id={kit.id("sticker")} x="-5%" y="-5%" width="110%" height="110%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={4} result="d" />
            <feFlood floodColor="#ffffff" />
            <feComposite in2="d" operator="in" result="o" />
            <feMerge>
              <feMergeNode in="o" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <Defs k={kit} />
        <rect width={W} height={H} fill="#EFE6D5" />
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#2b2522" />
        <g clipPath={`url(#${kit.id("pw")})`}>
          {sceneTreated && <image href={sceneTreated} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="xMidYMid slice" />}
          {sceneCutTreated && (
            <image href={sceneCutTreated} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="xMidYMid slice" filter={`url(#${kit.id("sticker")})`} />
          )}
        </g>
        {scene &&
          names.map((n, i) => {
            const p = spots[i] ?? spots[0];
            const s = fitSize(n, hand, W * 0.28, 5.2 * u);
            const half = measure(n, hand, s) / 2;
            // Above the head when there's headroom; otherwise beside it (left person left, right person right).
            // (the detected top can sit below a turban or veil, so keep a generous gap)
            const roomy = p.y - box.y > 9 * u;
            const side = i === 0 ? -1 : 1;
            const y = roomy ? p.y - 3.4 * u : p.y + 4 * u;
            const x0 = roomy ? p.x : p.x + side * (half + 7 * u);
            const x = Math.min(Math.max(x0, box.x + half + 4 * u), box.x + box.w - half - 4 * u);
            return (
              <g key={i} fill="none" stroke="#fff" strokeWidth={u * 0.3} strokeLinecap="round">
                <T x={x} y={y} font={hand} size={s} fill="#fff" anchor="middle">
                  {n}
                </T>
                <path d={heartPath(1.6 * u)} transform={`translate(${x + half + 2.5 * u} ${y - 1 * u}) rotate(12)`} />
                <path d={heartPath(1.2 * u)} transform={`translate(${x - half - 3 * u} ${y + 4 * u}) rotate(-10)`} />
                <path d={`M${x - half - 2 * u},${y - 3 * u} l-1.6 ${-1.4 * u} M${x - half - 3.2 * u},${y - 2 * u} l${-1.6 * u} -0.6 M${x - half - 1 * u},${y - 3.6 * u} l0 ${-1.6 * u}`} />
              </g>
            );
          })}
        <Grain k={kit} amount={0.5} />
        {/* the save-the-date block */}
        <g fill={ink}>
          {titleOverride ? (
            <T x={W / 2} y={ty} font={serif} size={Math.min(8 * u, fitSize(titleOverride, serif, W * 0.7, 8 * u))} fill={ink} anchor="middle" ls={0.04}>
              {titleOverride}
            </T>
          ) : (
            <text x={W / 2} y={ty} textAnchor="middle" fontFamily="'Cormorant Garamond'" fontWeight={600} fontSize={8 * u} fill={ink} letterSpacing={0.3 * u} style={{ fontVariantNumeric: "lining-nums" }}>
              SAVE{" "}
              <tspan fontStyle="italic" fontWeight={500} fontSize={6.4 * u} letterSpacing={0}>
                the
              </tspan>{" "}
              DATE
            </text>
          )}
          <path d={heartPath(2 * u)} transform={`translate(${W * 0.15} ${ty - 2.6 * u})`} fill="none" stroke={ink} strokeWidth={u * 0.35} />
          <path d={heartPath(2 * u)} transform={`translate(${W * 0.85} ${ty - 2.6 * u})`} fill="none" stroke={ink} strokeWidth={u * 0.35} />
          <line x1={W * 0.27} x2={W * 0.46} y1={ty + 4.2 * u} y2={ty + 4.2 * u} stroke={ink} strokeWidth={u * 0.22} />
          <line x1={W * 0.54} x2={W * 0.73} y1={ty + 4.2 * u} y2={ty + 4.2 * u} stroke={ink} strokeWidth={u * 0.22} />
          <path d={heartPath(1.6 * u)} transform={`translate(${W / 2} ${ty + 4.4 * u})`} fill="none" stroke={ink} strokeWidth={u * 0.3} />
          {dParts ? (
            <text x={W / 2} y={ty + 10.5 * u} textAnchor="middle" fontFamily="'Cormorant Garamond'" fontWeight={600} fontSize={4.4 * u} fill={ink} letterSpacing={0.6 * u} style={{ fontVariantNumeric: "lining-nums" }}>
              {dParts.day}
              <tspan fontSize={2.6 * u} dy={-1.8 * u}>
                {dParts.suf}
              </tspan>
              <tspan dy={1.8 * u}> {dParts.rest}</tspan>
            </text>
          ) : (
            <T x={W / 2} y={ty + 11.5 * u} font={serif} size={4 * u} fill={ink} anchor="middle" ls={0.2}>
              DATE TO BE ANNOUNCED
            </T>
          )}
          {(place || data.tagline.trim()) && (
            <T x={W / 2} y={ty + 14.6 * u} font={{ family: "Cormorant Garamond", weight: 500, italic: true }} size={2.8 * u} fill={ink} anchor="middle" maxW={W * 0.8}>
              {[data.tagline.trim(), place].filter(Boolean).join(" · ")}
            </T>
          )}
          <path d={heartPath(1.6 * u)} transform={`translate(${W / 2} ${H - 2.6 * u})`} fill="none" stroke={ink} strokeWidth={u * 0.3} />
        </g>
      </g>
    );
  }

  /* ---------- Embroidered Couture: burgundy damask, cream panel, gold type ---------- */
  function couture() {
    const panel = { x: W * 0.05, y: H * 0.2, w: W * 0.9, h: H * 0.5 };
    const serif = { family: "Cinzel", weight: 600 };
    const title = data.title.trim() || `${a} & ${b}`;
    const titleT = isLatin(title) ? title.toUpperCase() : title;
    const ts = fitSize(titleT, serif, panel.w * 0.74, 10 * u, 4, 0.06);
    const initials = `${[...a][0] ?? ""}${[...b][0] ?? ""}`.toUpperCase();
    const r = rng(23);
    const butterfly = (x: number, y: number, s: number, rot: number) => (
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <path d={`M0,0 C${-s},${-s * 1.1} ${-s * 1.5},${-s * 0.1} ${-s * 0.2},${s * 0.15} Z`} fill="#A3324E" stroke="#F3D1DA" strokeWidth={u * 0.2} />
        <path d={`M0,0 C${s},${-s * 1.1} ${s * 1.5},${-s * 0.1} ${s * 0.2},${s * 0.15} Z`} fill="#A3324E" stroke="#F3D1DA" strokeWidth={u * 0.2} />
        <path d={`M0,0 C${-s * 0.7},${s * 0.2} ${-s * 0.8},${s * 0.8} ${-s * 0.1},${s * 0.4} Z`} fill="#D9819A" />
        <path d={`M0,0 C${s * 0.7},${s * 0.2} ${s * 0.8},${s * 0.8} ${s * 0.1},${s * 0.4} Z`} fill="#D9819A" />
        <rect x={-s * 0.05} y={-s * 0.4} width={s * 0.1} height={s * 0.85} rx={s * 0.05} fill="#3a1018" />
      </g>
    );
    return (
      <g>
        <Defs k={kit} />
        <defs>
          <linearGradient id={kit.id("gold")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F8E7A4" />
            <stop offset="0.45" stopColor="#D4A537" />
            <stop offset="0.55" stopColor="#A9761F" />
            <stop offset="1" stopColor="#E7C66F" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="#6B1424" />
        {/* tone-on-tone damask */}
        <g opacity={0.22}>
          {Array.from({ length: 34 }, (_, i) => (
            <FolkFlower key={i} x={r.range(0, W)} y={r.pick([r.range(0, H * 0.2), r.range(H * 0.7, H)])} s={r.range(3, 6) * u} petals={6} c1="#B4455A" c2="#8E2238" c3="#B4455A" rot={r.range(0, 60)} />
          ))}
        </g>
        <rect x={panel.x} y={panel.y} width={panel.w} height={panel.h} fill="#EEE6D8" />
        {frameArt ? (
          <image href={frameArt} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
        ) : (
          <g>
            <Rose x={W * 0.12} y={H * 0.12} s={W * 0.14} c="#D98BA4" dark="#7A1E3A" />
            <Rose x={W * 0.86} y={H * 0.13} s={W * 0.13} c="#F3EAE4" dark="#B05A75" />
            <Rose x={W * 0.1} y={H * 0.86} s={W * 0.15} c="#A3324E" dark="#4A0E1E" />
            <Rose x={W * 0.88} y={H * 0.84} s={W * 0.14} c="#F3EAE4" dark="#B05A75" />
            {butterfly(W * 0.24, H * 0.27, 5 * u, -12)}
            {butterfly(W * 0.78, H * 0.55, 4.5 * u, 14)}
          </g>
        )}
        <T x={W / 2} y={panel.y + panel.h * 0.12} font={serif} size={2.8 * u} fill={`url(#${kit.id("gold")})`} anchor="middle" ls={0.08} upper maxW={panel.w * 0.6}>
          {data.tagline.trim() || T0.defaultTagline}
        </T>
        <T x={W / 2 + u * 0.25} y={panel.y + panel.h * 0.27 + u * 0.3} font={serif} size={ts} fill="#7a5a1a" anchor="middle" ls={0.06} opacity={0.35}>
          {titleT}
        </T>
        <T x={W / 2} y={panel.y + panel.h * 0.27} font={serif} size={ts} fill={`url(#${kit.id("gold")})`} anchor="middle" ls={0.06}>
          {titleT}
        </T>
        <T x={W / 2} y={panel.y + panel.h * 0.27 + 5.5 * u} font={serif} size={2.4 * u} fill={`url(#${kit.id("gold")})`} anchor="middle" ls={0.12} upper maxW={panel.w * 0.56}>
          {[date, place].filter(Boolean).join(" · ")}
        </T>
        {/* monogram roundel in place of a logo */}
        <g transform={`translate(${W / 2} ${H * 0.93})`}>
          <circle r={6.5 * u} fill="none" stroke={`url(#${kit.id("gold")})`} strokeWidth={u * 1.1} />
          <circle r={5.2 * u} fill="none" stroke={`url(#${kit.id("gold")})`} strokeWidth={u * 0.3} />
          <T x={0} y={u * 1.4} font={{ family: "Cinzel", weight: 700 }} size={Math.min(4 * u, fitSize(initials, { family: "Cinzel", weight: 700 }, 7 * u, 4 * u))} fill={`url(#${kit.id("gold")})`} anchor="middle">
            {initials}
          </T>
        </g>
        <Grain k={kit} amount={0.4} />
      </g>
    );
  }

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      className={className}
      style={{ opacity: ready && !waiting && (!cutRaw || trimmed) ? 1 : 0, transition: "opacity .2s" }}
      data-ready={ready && !waiting ? "1" : "0"}
      role="img"
      aria-label={`${titleRaw} wedding poster`}
    >
      {body}
    </svg>
  );
});
