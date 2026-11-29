"use client";

import {
  archPath,
  ArtImage,
  Bloom,
  Defs,
  ExtText,
  F,
  FlowerField,
  fs,
  Grain,
  headline,
  nativeSpec,
  Parrot,
  PhotoImage,
  scheduleLines,
  Skyline,
  Sunburst,
  T,
  tall,
  type Kit,
} from "../kit";

function Sky({ k, sunX, sunY }: { k: Kit; sunX: number; sunY: number }) {
  const { W, H, pal, id, r, I } = k;
  if (k.art) return <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />;
  return (
    <g>
      <defs>
        <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.paper} />
          <stop offset="0.55" stopColor={pal.paper} />
          <stop offset="1" stopColor={pal.accent} />
        </linearGradient>
        <radialGradient id={id("sun")}>
          <stop offset="0.55" stopColor={pal.pop2} />
          <stop offset="1" stopColor={pal.pop2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id("sky")})`} />
      <Sunburst cx={sunX} cy={sunY} R={H * 1.2} rays={28} color={pal.pop2} opacity={0.08 + I * 0.12} />
      <circle cx={sunX} cy={sunY} r={W * 0.3} fill={`url(#${id("sun")})`} opacity={0.6} />
      <circle cx={sunX} cy={sunY} r={W * 0.17} fill={pal.pop2} />
      <g filter={`url(#${id("soft")})`} opacity={0.5}>
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} cx={r.range(0, W)} cy={r.range(H * 0.08, H * 0.55)} rx={W * r.range(0.15, 0.3)} ry={W * r.range(0.025, 0.05)} fill={pal.pop2} />
        ))}
      </g>
    </g>
  );
}

function Billing({ k, y0, color, align = "middle" }: { k: Kit; y0: number; color: string; align?: "middle" }) {
  const { W, H, f, c } = k;
  const u = W / 100;
  const body = F.body(f);
  const lines: { t: string; s: number; ls: number; italic?: boolean }[] = [];
  lines.push({ t: c.dateLong ? `${c.day ? c.day + " · " : ""}${c.dateLong}` : "", s: 4.6 * u, ls: 0.14 });
  if (c.time) lines.push({ t: c.time, s: 3 * u, ls: 0.2 });
  if (c.place) lines.push({ t: c.place, s: 3.2 * u, ls: 0.18 });
  let y = y0;
  return (
    <g>
      {lines.map((l, i) => {
        const el = (
          <T key={i} x={W / 2} y={y} font={body} size={l.s} fill={color} anchor={align} ls={l.ls} maxW={W * 0.86} upper>
            {l.t}
          </T>
        );
        y += l.s * 1.55;
        return el;
      })}
      {(c.footer || c.tagline) && (
        <T x={W / 2} y={Math.min(y + u, H - 3 * u)} font={{ family: f.body, weight: 400, italic: true }} size={2.8 * u} fill={color} anchor="middle" maxW={W * 0.8} opacity={0.85}>
          {c.footer || c.tagline}
        </T>
      )}
    </g>
  );
}

/** Concept 1 — "The Title Card": the names are the hoarding. */
export function BollywoodType(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const groundY = H * (t > 1.6 ? 0.66 : t < 1.1 ? 0.74 : 0.76);
  const hl = headline(k, F.title(f));
  const maxS = Math.min(W * 0.27, H * 0.19);
  const sizes = hl.lines.map((l) => fs(l.text, l.font, W * 0.82, maxS));
  const titleTop = H * (t > 1.6 ? 0.2 : 0.17);
  const ampS = Math.min(sizes[0], sizes[1] ?? sizes[0]) * 0.5;
  const ys: number[] = [];
  let y = titleTop + sizes[0] * 0.82;
  ys.push(y);
  if (sizes[1]) {
    y += sizes[0] * 0.18 + ampS * 0.75 + sizes[1] * 0.8;
    ys.push(y);
  }
  const depth = u * (0.8 + I * 1.4);
  const rot = -4 - I * 3;
  const sched = t > 1.6 ? scheduleLines(c, 4) : [];

  return (
    <g>
      <Defs k={k} />
      <Sky k={k} sunX={W * 0.7} sunY={groundY - H * 0.05} />
      {!k.art && <Skyline x={-u * 2} y={groundY - H * 0.12} w={W + u * 4} h={H * 0.12} r={r} color={pal.ink} />}
      <rect x={0} y={groundY - 1} width={W} height={H - groundY + 1} fill={pal.ink} />

      {/* credits */}
      <T x={W / 2} y={H * 0.065} font={F.body(f)} size={2.9 * u} fill={pal.ink} anchor="middle" ls={0.3} maxW={W * 0.8} upper>
        {c.kicker}
      </T>
      <line x1={W * 0.36} x2={W * 0.64} y1={H * 0.085} y2={H * 0.085} stroke={pal.ink} strokeWidth={u * 0.3} />

      <g transform={`rotate(${rot} ${W / 2} ${titleTop + (ys[ys.length - 1] - titleTop) / 2})`}>
        {hl.lines.map((l, i) => (
          <ExtText key={i} x={W / 2} y={ys[i]} text={l.text} font={l.font} size={sizes[i]} fill={pal.accent} stroke={pal.pop2} sw={u * 0.9} shadow={pal.ink} depth={depth} step={u * 0.22} />
        ))}
        {hl.lines.length === 2 && (
          <T x={W / 2} y={ys[0] + sizes[0] * 0.15 + ampS * 0.7} font={{ family: "Yellowtail" }} size={ampS} fill={pal.pop} stroke={pal.pop2} sw={u * 0.6} anchor="middle">
            {c.amp}
          </T>
        )}
        {hl.sub && (
          <T x={W / 2} y={ys[0] + sizes[0] * 0.55} font={{ family: "Yellowtail" }} size={7 * u} fill={pal.pop} stroke={pal.pop2} sw={u * 0.6} anchor="middle" maxW={W * 0.8}>
            {hl.sub}
          </T>
        )}
      </g>

      {c.native.show && c.native.title && (
        <T x={W * 0.9} y={titleTop - u * 2} font={nativeSpec(k)} size={Math.min(10 * u, fs(c.native.title, nativeSpec(k), W * 0.4, 10 * u))} fill={pal.pop2} stroke={pal.ink} sw={u * 0.8} anchor="end" rotate={-6}>
          {c.native.title}
        </T>
      )}
      {c.native.show && c.native.a && c.native.b && !c.native.led && (
        <T x={W * 0.08} y={titleTop - u * 2} font={nativeSpec(k)} size={4 * u} fill={pal.ink} maxW={W * 0.42}>
          {`${c.native.a} · ${c.native.b}`}
        </T>
      )}

      <Billing k={k} y0={groundY + H * 0.07} color={pal.pop2} />
      {sched.length > 0 && (
        <g>
          {sched.map((s, i) => (
            <g key={i}>
              <T x={W * 0.12} y={H * 0.86 + i * u * 4.4} font={F.title(f)} size={3.4 * u} fill={pal.paper} maxW={W * 0.3}>
                {s.name}
              </T>
              <T x={W * 0.88} y={H * 0.86 + i * u * 4.4} font={F.body(f)} size={2.6 * u} fill={pal.pop2} anchor="end" maxW={W * 0.5} upper ls={0.1}>
                {s.when}
              </T>
            </g>
          ))}
        </g>
      )}
      <Grain k={k} aged />
    </g>
  );
}

/** Concept 2 — "Leading Roles": the couple framed in an arch, script names across the hem. */
export function BollywoodPortrait(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const frame = u * 3.2;
  const aw = W * (t < 1.1 ? 0.5 : 0.66);
  const ax = (W - aw) / 2;
  const ay = H * (t > 1.6 ? 0.16 : 0.13);
  const ah = H * (t > 1.6 ? 0.48 : t < 1.1 ? 0.56 : 0.55);
  const arch = archPath(ax, ay, aw, ah);
  const hl = headline(k, F.names(f));
  const scriptFont = { family: "Yellowtail" };
  const nameLine = hl.lines.length === 2 ? `${hl.lines[0].text} & ${hl.lines[1].text}` : hl.lines[0].text;
  const nameFont = hl.lines[0].native ? hl.lines[0].font : scriptFont;
  const nameS = fs(nameLine, nameFont, W * 0.86, 16 * u);
  const nameY = ay + ah + nameS * 0.3;

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.ink} />
      <rect x={frame} y={frame} width={W - frame * 2} height={H - frame * 2} fill={pal.paper} />
      {k.art ? (
        <ArtImage k={k} box={{ x: frame, y: frame, w: W - frame * 2, h: H - frame * 2 }} />
      ) : (
        <g>
          <Sunburst cx={W / 2} cy={ay + aw * 0.55} R={H} rays={36} color={pal.accent} opacity={0.12 + I * 0.18} />
          <FlowerField area={{ x: frame - u * 4, y: ay + ah * 0.5, w: ax - frame + u * 2, h: H - ay - ah * 0.5 - frame }} r={r} colors={[pal.accent, pal.pop, pal.pop2, pal.ink]} density={0.7 + I * 0.6} size={0.7} unit={W} />
          <FlowerField area={{ x: ax + aw - u * 2, y: ay + ah * 0.5, w: W - ax - aw - frame + u * 6, h: H - ay - ah * 0.5 - frame }} r={r} colors={[pal.accent, pal.pop, pal.pop2, pal.ink]} density={0.7 + I * 0.6} size={0.7} unit={W} />
        </g>
      )}
      <defs>
        <clipPath id={id("arch")}>
          <path d={arch} />
        </clipPath>
      </defs>
      <path d={arch} fill={pal.accent} transform={`translate(${u * 1.6} ${u * 1.6})`} />
      <path d={arch} fill={pal.pop} />
      {k.photo ? (
        <PhotoImage k={k} box={{ x: ax, y: ay, w: aw, h: ah }} clip={`url(#${id("arch")})`} />
      ) : (
        <g clipPath={`url(#${id("arch")})`}>
          <rect x={ax} y={ay} width={aw} height={ah} fill={pal.pop} />
          <circle cx={W / 2} cy={ay + ah * 0.55} r={aw * 0.32} fill={pal.pop2} />
          <Skyline x={ax} y={ay + ah * 0.7} w={aw} h={ah * 0.14} r={r} color={pal.ink} />
          <rect x={ax} y={ay + ah * 0.84} width={aw} height={ah * 0.16} fill={pal.ink} />
          <Parrot x={W / 2 - aw * 0.2} y={ay + ah * 0.7} s={aw * 0.26} body="#3f9b4a" wing="#2d6e36" beak={pal.accent} />
          <Parrot x={W / 2 + aw * 0.2} y={ay + ah * 0.7} s={aw * 0.26} flip body="#3f9b4a" wing="#2d6e36" beak={pal.accent} />
        </g>
      )}
      <path d={arch} fill="none" stroke={pal.pop2} strokeWidth={u * 0.8} />

      <T x={W / 2} y={ay - u * 3.4} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={3.4 * u} fill={pal.ink} anchor="middle" maxW={W * 0.8}>
        {c.kicker}
      </T>

      <g transform={`rotate(-5 ${W / 2} ${nameY})`}>
        <T x={W / 2 + u * 0.8} y={nameY + u * 0.8} font={nameFont} size={nameS} fill={pal.ink} anchor="middle">
          {nameLine}
        </T>
        <T x={W / 2} y={nameY} font={nameFont} size={nameS} fill={pal.accent} stroke={pal.pop2} sw={u * 1.1} anchor="middle">
          {nameLine}
        </T>
      </g>
      {hl.sub && (
        <T x={W / 2} y={nameY + nameS * 0.55} font={F.body(f)} size={3 * u} fill={pal.ink} anchor="middle" ls={0.2} upper maxW={W * 0.8}>
          {hl.sub}
        </T>
      )}
      {c.native.show && c.native.title && (
        <T x={W - frame - u * 4} y={frame + u * 9} font={nativeSpec(k)} size={Math.min(8 * u, fs(c.native.title, nativeSpec(k), W * 0.26, 8 * u))} fill={pal.accent} stroke={pal.paper} sw={u * 0.6} anchor="end" rotate={-5}>
          {c.native.title}
        </T>
      )}
      {c.native.show && c.native.a && c.native.b && (
        <T x={frame + u * 4} y={frame + u * 7.5} font={nativeSpec(k)} size={4 * u} fill={pal.ink} maxW={W * 0.28}>
          {`${c.native.a} · ${c.native.b}`}
        </T>
      )}

      <g>
        <rect x={W * 0.18} y={H - frame - H * (t < 1.1 ? 0.11 : 0.125)} width={W * 0.64} height={H * (t < 1.1 ? 0.11 : 0.125)} fill={pal.paper} />
        <T x={W / 2} y={H - frame - H * (t < 1.1 ? 0.075 : 0.09)} font={F.body(f)} size={3.6 * u} fill={pal.ink} anchor="middle" ls={0.12} upper maxW={W * 0.84}>
          {c.dateLong}
        </T>
        <T x={W / 2} y={H - frame - H * (t < 1.1 ? 0.045 : 0.055)} font={F.body(f)} size={2.6 * u} fill={pal.ink} anchor="middle" ls={0.2} upper maxW={W * 0.84}>
          {[c.time, c.place].filter(Boolean).join("  ·  ")}
        </T>
        {(c.footer || c.tagline) && (
          <T x={W / 2} y={H - frame - H * 0.022} font={{ family: f.body, weight: 400, italic: true }} size={2.4 * u} fill={pal.ink} anchor="middle" maxW={W * 0.8} opacity={0.8}>
            {c.footer || c.tagline}
          </T>
        )}
      </g>
      <Grain k={k} aged />
    </g>
  );
}

/** Concept 3 — "Song Sequence": flowers, parrots and sunburst around a medallion. */
export function BollywoodCollage(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const cx = W / 2;
  const cy = H * (t > 1.6 ? 0.46 : 0.5);
  const R = Math.min(W * 0.34, H * 0.27);
  const hl = headline(k, F.title(f));
  const sizes = hl.lines.map((l) => fs(l.text, l.font, R * 1.55, R * 0.48));

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? (
        <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />
      ) : (
        <g>
          <Sunburst cx={cx} cy={cy} R={H * 1.1} rays={32} color={pal.accent} opacity={0.18 + I * 0.25} />
          <Bloom cx={cx} cy={cy} rx={W * 0.62} ry={H * 0.48} r={r} colors={[pal.accent, pal.pop, pal.pop2, pal.accent]} dark={pal.ink} n={Math.round(28 + I * 26)} />
          <Parrot x={W * 0.2} y={cy + R * 1.18} s={W * 0.2} body="#3f9b4a" wing="#2d6e36" beak={pal.accent} />
          <Parrot x={W * 0.8} y={cy + R * 1.18} s={W * 0.2} flip body="#3f9b4a" wing="#2d6e36" beak={pal.accent} />
        </g>
      )}
      <circle cx={cx} cy={cy} r={R * 1.07} fill={pal.ink} />
      <circle cx={cx} cy={cy} r={R} fill={pal.pop2} />
      <circle cx={cx} cy={cy} r={R * 0.93} fill="none" stroke={pal.accent} strokeWidth={u * 0.5} strokeDasharray={`${u} ${u * 0.8}`} />
      {k.photo && (
        <g>
          <defs>
            <clipPath id={k.id("med")}>
              <circle cx={cx} cy={cy} r={R * 0.9} />
            </clipPath>
          </defs>
          <PhotoImage k={k} box={{ x: cx - R, y: cy - R, w: R * 2, h: R * 2 }} clip={`url(#${k.id("med")})`} />
          <rect x={cx - R} y={cy + R * 0.1} width={R * 2} height={R * 0.9} fill={pal.pop2} opacity={0} />
        </g>
      )}
      {(() => {
        const yA = k.photo ? cy + R * 0.48 : cy - (hl.lines.length === 2 ? sizes[0] * 0.2 : -sizes[0] * 0.3);
        if (k.photo) {
          const line = hl.lines.length === 2 ? `${hl.lines[0].text} & ${hl.lines[1].text}` : hl.lines[0].text;
          const font = hl.lines[0].native ? hl.lines[0].font : { family: "Yellowtail" };
          const s = fs(line, font, W * 0.9, 13 * u);
          return (
            <g transform={`rotate(-4 ${cx} ${cy + R})`}>
              <T x={cx} y={cy + R + s * 0.35} font={font} size={s} fill={pal.accent} stroke={pal.pop2} sw={u * 1.1} anchor="middle">
                {line}
              </T>
            </g>
          );
        }
        return (
          <g>
            {hl.lines.map((l, i) => (
              <ExtText key={i} x={cx} y={yA + i * (sizes[0] * 0.95)} text={l.text} font={l.font} size={sizes[i]} fill={pal.accent} shadow={pal.ink} depth={u * (0.5 + I)} step={u * 0.2} />
            ))}
            {hl.lines.length === 2 && (
              <T x={cx} y={yA + sizes[0] * 0.3} font={{ family: "Yellowtail" }} size={sizes[0] * 0.38} fill={pal.pop} anchor="middle">
                {c.amp}
              </T>
            )}
          </g>
        );
      })()}
      {hl.sub && (
        <T x={cx} y={cy + R * 0.62} font={F.body(f)} size={2.8 * u} fill={pal.ink} anchor="middle" ls={0.18} upper maxW={R * 1.5}>
          {hl.sub}
        </T>
      )}

      {/* header ribbon */}
      <g>
        <path d={`M${W * 0.12},${H * 0.05} L${W * 0.88},${H * 0.05} L${W * 0.84},${H * 0.05 + 7 * u} L${W * 0.16},${H * 0.05 + 7 * u} Z`} fill={pal.ink} />
        {c.native.show && c.native.title ? (
          <T x={W / 2} y={H * 0.05 + 5.3 * u} font={nativeSpec(k)} size={5 * u} fill={pal.pop2} anchor="middle" maxW={W * 0.6}>
            {c.native.title}
          </T>
        ) : (
          <T x={W / 2} y={H * 0.05 + 4.8 * u} font={F.body(f)} size={3 * u} fill={pal.pop2} anchor="middle" ls={0.3} upper maxW={W * 0.62}>
            {c.kicker}
          </T>
        )}
      </g>

      {/* date ribbon */}
      <g>
        <rect x={W * 0.08} y={H - H * 0.13} width={W * 0.84} height={H * 0.09} fill={pal.ink} />
        <T x={W / 2} y={H - H * 0.13 + H * 0.045} font={F.body(f)} size={3.8 * u} fill={pal.pop2} anchor="middle" ls={0.14} upper maxW={W * 0.78}>
          {c.dateLong}
        </T>
        <T x={W / 2} y={H - H * 0.13 + H * 0.075} font={F.body(f)} size={2.4 * u} fill={pal.pop2} anchor="middle" ls={0.22} upper maxW={W * 0.78} opacity={0.85}>
          {[c.time, c.place].filter(Boolean).join("  ·  ")}
        </T>
      </g>
      <Grain k={k} aged />
    </g>
  );
}
