"use client";

import type { ReactNode } from "react";
import { ArtImage, Defs, F, fs, Grain, headline, heartPath, nativeSpec, PhotoImage, scheduleLines, sparklePath, starPath, T, tall, type Kit } from "../kit";

function ChromeDefs({ k }: { k: Kit }) {
  const { id, pal } = k;
  return (
    <defs>
      <linearGradient id={id("chrome")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.42" stopColor={pal.pop} />
        <stop offset="0.5" stopColor="#ffffff" />
        <stop offset="0.58" stopColor={pal.accent} />
        <stop offset="1" stopColor="#ffffff" />
      </linearGradient>
      <linearGradient id={id("holo")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={pal.paper} />
        <stop offset="0.35" stopColor={pal.pop} stopOpacity="0.55" />
        <stop offset="0.65" stopColor={pal.pop2} stopOpacity="0.5" />
        <stop offset="1" stopColor={pal.accent} stopOpacity="0.55" />
      </linearGradient>
      <radialGradient id={id("flash")} cx="50%" cy="40%" r="60%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="1" stopColor="#000" stopOpacity="0.35" />
      </radialGradient>
    </defs>
  );
}

function Sparkles({ k, n, color }: { k: Kit; n: number; color: string }) {
  const { W, H, r } = k;
  return (
    <g fill={color}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={sparklePath(r.range(1.2, 4.2) * (W / 100))} transform={`translate(${r.range(0, W)} ${r.range(0, H)})`} />
      ))}
    </g>
  );
}

/** Bubbly chrome lettering with chunky outline and drop shadow. */
function ChromeText({ k, x, y, text, font, size, anchor = "middle", rot = 0 }: { k: Kit; x: number; y: number; text: string; font: { family: string; weight?: number }; size: number; anchor?: "start" | "middle" | "end"; rot?: number }) {
  const { pal, id, W } = k;
  const u = W / 100;
  return (
    <g transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      <T x={x + u * 1.2} y={y + u * 1.2} font={font} size={size} fill={pal.ink} stroke={pal.ink} sw={u * 2} anchor={anchor}>
        {text}
      </T>
      <T x={x} y={y} font={font} size={size} fill={`url(#${id("chrome")})`} stroke={pal.ink} sw={u * 0.9} anchor={anchor}>
        {text}
      </T>
    </g>
  );
}

function LCD({ k, x, y, w, text, sub }: { k: Kit; x: number; y: number; w: number; text: string; sub?: string }) {
  const { W, pal } = k;
  const u = W / 100;
  const h = w * 0.3;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={u * 2.5} fill={pal.ink} />
      <rect x={x + u * 1.4} y={y + u * 1.4} width={w - u * 2.8} height={h - u * 2.8} rx={u * 1.4} fill="#b8d98a" />
      <T x={x + w / 2} y={y + h * (sub ? 0.56 : 0.66)} font={{ family: "VT323" }} size={fs(text, { family: "VT323" }, w * 0.84, h * 0.55)} fill="#203018" anchor="middle">
        {text}
      </T>
      {sub && (
        <T x={x + w / 2} y={y + h * 0.83} font={{ family: "VT323" }} size={h * 0.2} fill="#203018" anchor="middle" maxW={w * 0.84} upper>
          {sub}
        </T>
      )}
    </g>
  );
}

function Sticker({ k, x, y, rot, children, w, h, fill }: { k: Kit; x: number; y: number; rot: number; w: number; h: number; fill: string; children: ReactNode }) {
  const { W, pal } = k;
  const u = W / 100;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + u * 0.8} y={-h / 2 + u * 0.8} width={w} height={h} rx={h / 2} fill={pal.ink} opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#fff" />
      <rect x={-w / 2 + u} y={-h / 2 + u} width={w - u * 2} height={h - u * 2} rx={(h - u * 2) / 2} fill={fill} />
      {children}
    </g>
  );
}

/** Concept 1 — "Ringtone". */
export function Y2KType(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const lines = hl.lines.map((l) => ({ ...l, text: l.native ? l.text : l.text.toUpperCase() }));
  const sizes = lines.map((l) => fs(l.text, l.font, W * 0.84, Math.min(W * 0.24, H * 0.17)));
  const midY = H * (t > 1.6 ? 0.38 : t < 1.1 ? 0.42 : 0.4);
  const ys = lines.length === 2 ? [midY - sizes[1] * 0.25, midY + sizes[0] * 0.85] : [midY + sizes[0] * 0.3];
  const sched = t > 1.5 ? scheduleLines(c, 4) : [];

  return (
    <g>
      <Defs k={k} />
      <ChromeDefs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} /> : <rect width={W} height={H} fill={`url(#${id("holo")})`} />}
      {!k.art && (
        <g opacity={0.25}>
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={W / 2} cy={midY} r={(i + 1) * W * 0.12} fill="none" stroke="#fff" strokeWidth={u * 0.6} />
          ))}
        </g>
      )}
      <Sparkles k={k} n={Math.round(8 + I * 18)} color="#fff" />

      <Sticker k={k} x={W / 2} y={H * 0.1} rot={-3} w={W * 0.6} h={9 * u} fill={pal.accent}>
        <T x={0} y={u * 1.6} font={F.names(f)} size={4.2 * u} fill="#fff" anchor="middle" maxW={W * 0.52}>
          {hl.sub || c.kicker}
        </T>
      </Sticker>

      {lines.map((l, i) => (
        <ChromeText key={i} k={k} x={W / 2} y={ys[i]} text={l.text} font={l.font} size={sizes[i]} rot={-4} />
      ))}
      {lines.length === 2 && (
        <g transform={`translate(${W / 2} ${midY + sizes[0] * 0.18}) rotate(-8)`}>
          <path d={heartPath(sizes[0] * 0.42)} fill={pal.accent} stroke="#fff" strokeWidth={u * 0.8} transform={`scale(1.1)`} />
        </g>
      )}

      {c.native.show && c.native.title && (
        <Sticker k={k} x={W * 0.74} y={ys[ys.length - 1] + sizes[sizes.length - 1] * 0.4 + 6 * u} rot={6} w={W * 0.36} h={11 * u} fill={pal.pop2}>
          <T x={0} y={u * 2.2} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), W * 0.3, 6.5 * u)} fill={pal.ink} anchor="middle">
            {c.native.title}
          </T>
        </Sticker>
      )}

      <LCD k={k} x={W * 0.18} y={H * (t > 1.6 ? 0.66 : 0.7)} w={W * 0.64} text={c.dateNum} sub={[c.day, c.time].filter(Boolean).join(" · ")} />
      {sched.length > 0 &&
        sched.map((s, i) => (
          <T key={i} x={W / 2} y={H * 0.84 + i * 3.8 * u} font={F.body(f)} size={3.6 * u} fill={pal.ink} anchor="middle" maxW={W * 0.8} upper>
            {`${s.name} ★ ${s.when}`}
          </T>
        ))}
      <T x={W / 2} y={H - H * 0.055} font={F.names(f)} size={3.6 * u} fill={pal.ink} anchor="middle" maxW={W * 0.84}>
        {c.place}
      </T>
      {(c.footer || c.tagline) && (
        <T x={W / 2} y={H - H * 0.025} font={F.body(f)} size={3 * u} fill={pal.ink} anchor="middle" maxW={W * 0.84}>
          {c.footer || c.tagline}
        </T>
      )}
      {Array.from({ length: Math.round(1 + I * 3) }, (_, i) => (
        <path key={i} d={starPath(r.range(3, 5) * u, 5, 0.5)} fill={pal.pop2} stroke={pal.ink} strokeWidth={u * 0.4} transform={`translate(${r.pick([W * 0.1, W * 0.9])} ${r.range(H * 0.2, H * 0.8)}) rotate(${r.range(-20, 20)})`} />
      ))}
      <Grain k={k} amount={0.4} />
    </g>
  );
}

/** Concept 2 — "Digicam Flash". */
export function Y2KPortrait(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const box = { x: W * 0.07, y: H * 0.07, w: W * 0.86, h: H * (t > 1.6 ? 0.6 : t < 1.1 ? 0.6 : 0.62) };
  const line = hl.lines.map((l) => (l.native ? l.text : l.text.toUpperCase())).join(hl.lines.length === 2 ? " ♥ " : "");
  const ns = fs(line, hl.lines[0].font, W * 0.86, 13 * u);

  return (
    <g>
      <Defs k={k} />
      <ChromeDefs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      <rect width={W} height={H} fill={`url(#${id("holo")})`} opacity={0.6} />
      <defs>
        <clipPath id={id("cam")}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={u * 3} />
        </clipPath>
      </defs>
      <rect x={box.x - u * 1.5} y={box.y - u * 1.5} width={box.w + u * 3} height={box.h + u * 3} rx={u * 4} fill={pal.ink} />
      {k.photo ? (
        <PhotoImage k={k} box={box} clip={`url(#${id("cam")})`} />
      ) : k.art ? (
        <ArtImage k={k} box={box} clip={`url(#${id("cam")})`} />
      ) : (
        <g clipPath={`url(#${id("cam")})`}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={pal.accent} />
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${id("holo")})`} />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={r.range(box.x, box.x + box.w)} cy={r.range(box.y, box.y + box.h)} r={r.range(2, 9) * u} fill="#fff" opacity={r.range(0.1, 0.4)} />
          ))}
          <path d={heartPath(box.w * 0.3)} transform={`translate(${W / 2} ${box.y + box.h * 0.5})`} fill="#fff" opacity={0.85} />
        </g>
      )}
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={u * 3} fill={`url(#${id("flash")})`} />
      {/* viewfinder UI */}
      <g fill="none" stroke="#fff" strokeWidth={u * 0.5} opacity={0.9}>
        <path d={`M${box.x + 4 * u},${box.y + 10 * u} v${-6 * u} h${6 * u}`} />
        <path d={`M${box.x + box.w - 4 * u},${box.y + 10 * u} v${-6 * u} h${-6 * u}`} />
        <path d={`M${box.x + 4 * u},${box.y + box.h - 10 * u} v${6 * u} h${6 * u}`} />
        <path d={`M${box.x + box.w - 4 * u},${box.y + box.h - 10 * u} v${6 * u} h${-6 * u}`} />
      </g>
      <circle cx={box.x + 9 * u} cy={box.y + 9 * u} r={u * 1.3} fill="#ff2b2b" />
      <T x={box.x + 11.5 * u} y={box.y + 10.2 * u} font={{ family: "VT323" }} size={4 * u} fill="#fff">
        REC
      </T>
      <rect x={box.x + box.w - 15 * u} y={box.y + 7 * u} width={8 * u} height={4 * u} fill="none" stroke="#fff" strokeWidth={u * 0.4} />
      <rect x={box.x + box.w - 14.2 * u} y={box.y + 7.8 * u} width={5 * u} height={2.4 * u} fill="#fff" />
      <T x={box.x + 6 * u} y={box.y + box.h - 6 * u} font={{ family: "VT323" }} size={6 * u} fill="#ff9a2b">
        {c.dateDots.replace(/\./g, " ")}
      </T>

      <ChromeText k={k} x={W / 2} y={box.y + box.h + ns * 0.95 + 2 * u} text={line} font={hl.lines[0].font} size={ns} rot={-2} />
      <T x={W / 2} y={box.y + box.h + ns + 9 * u} font={F.names(f)} size={4 * u} fill={pal.ink} anchor="middle" maxW={W * 0.86}>
        {hl.sub || [c.dateLong, c.time].filter(Boolean).join(" · ")}
      </T>
      <T x={W / 2} y={box.y + box.h + ns + 14 * u} font={F.body(f)} size={4 * u} fill={pal.ink} anchor="middle" maxW={W * 0.86} upper>
        {hl.sub ? [c.dateLong, c.place].filter(Boolean).join(" · ") : c.place}
      </T>
      {c.native.show && c.native.title && (
        <Sticker k={k} x={box.x + box.w - 14 * u} y={box.y + box.h - 3 * u} rot={-8} w={W * 0.32} h={10 * u} fill={pal.pop2}>
          <T x={0} y={u * 2} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), W * 0.26, 6 * u)} fill={pal.ink} anchor="middle">
            {c.native.title}
          </T>
        </Sticker>
      )}
      {Array.from({ length: Math.round(2 + I * 4) }, (_, i) => {
        const x = r.pick([box.x + r.range(0, 12) * u, box.x + box.w - r.range(0, 12) * u]);
        const y = r.range(box.y + 15 * u, box.y + box.h - 15 * u);
        return i % 2 ? (
          <path key={i} d={heartPath(r.range(4, 7) * u)} fill={pal.accent} stroke="#fff" strokeWidth={u * 0.8} transform={`translate(${x} ${y}) rotate(${r.range(-25, 25)})`} />
        ) : (
          <path key={i} d={starPath(r.range(4, 6) * u, 5, 0.5)} fill={pal.pop2} stroke="#fff" strokeWidth={u * 0.8} transform={`translate(${x} ${y}) rotate(${r.range(-25, 25)})`} />
        );
      })}
      <Sparkles k={k} n={Math.round(4 + I * 10)} color="#fff" />
      <Grain k={k} amount={0.4} />
    </g>
  );
}

/** Concept 3 — "Sticker Sheet". */
export function Y2KCollage(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const lines = hl.lines.map((l) => ({ ...l, text: l.native ? l.text : l.text.toUpperCase() }));
  const y0 = H * (t > 1.6 ? 0.28 : t < 1.1 ? 0.27 : 0.26);
  const gap = Math.min(H * 0.17, W * 0.24);

  const butterfly = (x: number, y: number, s: number, rot: number, col: string) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={-s * 0.45} cy={-s * 0.25} rx={s * 0.5} ry={s * 0.38} fill={col} stroke="#fff" strokeWidth={u * 0.8} transform={`rotate(-25 ${-s * 0.45} ${-s * 0.25})`} />
      <ellipse cx={s * 0.45} cy={-s * 0.25} rx={s * 0.5} ry={s * 0.38} fill={col} stroke="#fff" strokeWidth={u * 0.8} transform={`rotate(25 ${s * 0.45} ${-s * 0.25})`} />
      <ellipse cx={-s * 0.3} cy={s * 0.3} rx={s * 0.3} ry={s * 0.24} fill={col} stroke="#fff" strokeWidth={u * 0.8} />
      <ellipse cx={s * 0.3} cy={s * 0.3} rx={s * 0.3} ry={s * 0.24} fill={col} stroke="#fff" strokeWidth={u * 0.8} />
      <rect x={-s * 0.06} y={-s * 0.5} width={s * 0.12} height={s} rx={s * 0.06} fill={pal.ink} />
    </g>
  );

  return (
    <g>
      <Defs k={k} />
      <ChromeDefs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} /> : <rect width={W} height={H} fill={`url(#${id("holo")})`} />}
      <rect x={u * 3} y={u * 3} width={W - u * 6} height={H - u * 6} rx={u * 3} fill="none" stroke={pal.ink} strokeWidth={u * 0.3} strokeDasharray={`${u * 1.5} ${u}`} />
      <T x={u * 6} y={u * 8} font={{ family: "VT323" }} size={3.4 * u} fill={pal.ink} upper>
        {"Sticker sheet · vol. 1"}
      </T>

      {lines.map((l, i) => {
        const s = fs(l.text, l.font, W * 0.68, gap * 0.62);
        const tw = Math.min(W * 0.86, s * 0.62 * [...l.text].length + 10 * u);
        const fill = i === 0 ? pal.accent : pal.pop;
        return (
          <Sticker key={i} k={k} x={W / 2 + (i === 0 ? -W * 0.03 : W * 0.03)} y={y0 + i * gap} rot={i === 0 ? -4 : 3} w={Math.max(tw, W * 0.6)} h={gap * 0.82} fill={fill}>
            <T x={0} y={s * 0.36} font={l.font} size={s} fill="#fff" stroke={pal.ink} sw={u * 0.5} anchor="middle">
              {l.text}
            </T>
          </Sticker>
        );
      })}
      {lines.length === 2 && <path d={heartPath(9 * u)} transform={`translate(${W * 0.82} ${y0 + gap * 0.5}) rotate(14)`} fill={pal.pop2} stroke="#fff" strokeWidth={u} />}

      {butterfly(W * 0.18, y0 + gap * (lines.length) + 4 * u, 9 * u, -15, pal.pop2)}
      <g transform={`translate(${W * 0.15} ${y0 - gap * 0.75})`}>
        <circle r={7 * u} fill="#FFE14D" stroke="#fff" strokeWidth={u} />
        <circle cx={-2.4 * u} cy={-1.6 * u} r={u * 0.9} fill={pal.ink} />
        <circle cx={2.4 * u} cy={-1.6 * u} r={u * 0.9} fill={pal.ink} />
        <path d={`M${-3.6 * u},${1.4 * u} Q0,${5.4 * u} ${3.6 * u},${1.4 * u}`} fill="none" stroke={pal.ink} strokeWidth={u * 0.7} strokeLinecap="round" />
      </g>

      <Sticker k={k} x={W * 0.62} y={y0 + gap * lines.length + 6 * u} rot={-5} w={W * 0.56} h={13 * u} fill={pal.ink}>
        <T x={0} y={u * 2.6} font={{ family: "VT323" }} size={fs(c.dateNum, { family: "VT323" }, W * 0.46, 9 * u)} fill={pal.pop2} anchor="middle">
          {c.dateNum}
        </T>
      </Sticker>
      <Sticker k={k} x={W * 0.42} y={y0 + gap * lines.length + 22 * u} rot={3} w={W * 0.7} h={10 * u} fill="#fff">
        <T x={0} y={u * 1.6} font={F.names(f)} size={4 * u} fill={pal.ink} anchor="middle" maxW={W * 0.62}>
          {[c.time, c.place].filter(Boolean).join(" · ")}
        </T>
      </Sticker>
      {c.native.show && c.native.title && (
        <g transform={`translate(${W * 0.8} ${y0 - gap * 0.7}) rotate(10)`}>
          <circle r={11 * u} fill="#fff" />
          <circle r={10 * u} fill={pal.pop2} />
          <T x={0} y={u * 2} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), 16 * u, 6 * u)} fill={pal.ink} anchor="middle">
            {c.native.title}
          </T>
        </g>
      )}
      {(hl.sub || c.kicker) && (
        <T x={W / 2} y={H - 7 * u} font={F.names(f)} size={3.6 * u} fill={pal.ink} anchor="middle" maxW={W * 0.84}>
          {hl.sub || c.footer || c.kicker}
        </T>
      )}
      {Array.from({ length: Math.round(3 + I * 6) }, (_, i) => (
        <path key={i} d={i % 2 ? heartPath(r.range(2.5, 4.5) * u) : starPath(r.range(2.5, 4) * u, 5, 0.5)} fill={r.pick([pal.accent, pal.pop, pal.pop2])} stroke="#fff" strokeWidth={u * 0.6} transform={`translate(${r.range(W * 0.08, W * 0.92)} ${r.range(H * 0.75, H * 0.9)}) rotate(${r.range(-30, 30)})`} />
      ))}
      <Sparkles k={k} n={Math.round(6 + I * 12)} color="#fff" />
      <Grain k={k} amount={0.35} />
    </g>
  );
}
