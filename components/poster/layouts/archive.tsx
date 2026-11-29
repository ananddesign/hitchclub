"use client";

import {
  ArtImage,
  Defs,
  ExtText,
  F,
  FlowerField,
  FolkFlower,
  fs,
  Grain,
  headline,
  nativeSpec,
  PhotoImage,
  starPath,
  T,
  tall,
  type Kit,
} from "../kit";

function Rule({ x1, x2, y, color, u }: { x1: number; x2: number; y: number; color: string; u: number }) {
  const m = (x1 + x2) / 2;
  return (
    <g>
      <line x1={x1} x2={m - u * 2} y1={y} y2={y} stroke={color} strokeWidth={u * 0.35} />
      <line x1={m + u * 2} x2={x2} y1={y} y2={y} stroke={color} strokeWidth={u * 0.35} />
      <path d={`M${m},${y - u * 1.2} L${m + u * 1.2},${y} L${m},${y + u * 1.2} L${m - u * 1.2},${y} Z`} fill={color} />
    </g>
  );
}

/** Concept 1 — "Lettered by Hand": regional-script title like a painted shop sign. */
export function ArchiveType(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const flowers = [pal.accent, pal.pop, pal.pop2, "#3d7a4a"];
  // The hero word: native title if present (that's what makes it regional), else the names.
  const useNativeHero = c.native.show && !!c.native.title && !c.feature;
  const heroFont = useNativeHero ? nativeSpec(k) : F.title(f);
  const heroText = useNativeHero ? c.native.title : hl.lines.map((l) => l.text).join(" & ");
  const heroS = fs(heroText, heroFont, W * 0.84, Math.min(W * (useNativeHero ? 0.36 : 0.2), H * 0.24));
  const heroY = H * (t > 1.6 ? 0.36 : t < 1.1 ? 0.4 : 0.37);
  const nameS = fs(`${c.a} & ${c.b}`, F.names(f), W * 0.76, 9 * u);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? (
        <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />
      ) : (
        <FlowerField area={{ x: -W * 0.05, y: -H * 0.03, w: W * 1.1, h: H * 1.06 }} clear={{ x: W * 0.1, y: H * 0.16, w: W * 0.8, h: H * 0.62 }} r={r} colors={flowers} density={0.6 + I * 0.8} size={0.9} />
      )}

      <T x={W * 0.08} y={H * 0.075} font={c.native.show && c.native.a ? nativeSpec(k) : F.body(f)} size={4 * u} fill={pal.ink} maxW={W * 0.5}>
        {c.native.show && c.native.a && c.native.b ? `${c.native.a} · ${c.native.b}` : `${c.a} · ${c.b}`}
      </T>
      <line x1={W * 0.08} x2={W * 0.3} y1={H * 0.09} y2={H * 0.09} stroke={pal.ink} strokeWidth={u * 0.3} />

      <g transform={`rotate(${-2 - I * 2} ${W / 2} ${heroY})`}>
        <ExtText x={W / 2} y={heroY} text={heroText} font={heroFont} size={heroS} fill={pal.accent} shadow={pal.ink} depth={u * (0.6 + I * 1.2)} step={u * 0.25} />
      </g>
      {useNativeHero && (
        <T x={W * 0.86} y={heroY + heroS * 0.32} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={3.6 * u} fill={pal.ink} anchor="end" maxW={W * 0.5}>
          {c.native.tagline || c.kicker}
        </T>
      )}

      <Rule x1={W * 0.2} x2={W * 0.8} y={heroY + heroS * 0.55} color={pal.ink} u={u} />
      {(useNativeHero || hl.sub) && (
        <T x={W / 2} y={heroY + heroS * 0.55 + nameS * 1.3} font={F.names(f)} size={nameS} fill={pal.ink} anchor="middle">
          {`${c.a} & ${c.b}`}
        </T>
      )}

      <g>
        <rect x={W * 0.12} y={H * 0.79} width={W * 0.76} height={H * 0.15} fill={pal.pop2} stroke={pal.ink} strokeWidth={u * 0.4} />
        <rect x={W * 0.13} y={H * 0.79 + u} width={W * 0.74} height={H * 0.15 - 2 * u} fill="none" stroke={pal.ink} strokeWidth={u * 0.2} />
        <T x={W / 2} y={H * 0.79 + H * 0.055} font={F.body(f)} size={4 * u} fill={pal.ink} anchor="middle" ls={0.12} upper maxW={W * 0.68}>
          {c.dateLong}
        </T>
        <T x={W / 2} y={H * 0.79 + H * 0.09} font={F.body(f)} size={2.7 * u} fill={pal.ink} anchor="middle" ls={0.16} upper maxW={W * 0.68}>
          {[c.time, c.place].filter(Boolean).join(" · ")}
        </T>
        {(c.footer || (!useNativeHero && c.tagline)) && (
          <T x={W / 2} y={H * 0.79 + H * 0.123} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.5 * u} fill={pal.ink} anchor="middle" maxW={W * 0.68}>
            {c.footer || c.tagline}
          </T>
        )}
      </g>
      <Grain k={k} aged />
    </g>
  );
}

/** Concept 2 — "Studio Photograph": a deckle-edged sepia cabinet portrait on flower paper. */
export function ArchivePortrait(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const pw = W * (t < 1.1 ? 0.5 : 0.64);
  const ph = pw * 1.18;
  const px = W * (t < 1.1 ? 0.42 : 0.18);
  const py = H * (t > 1.6 ? 0.3 : t < 1.1 ? 0.12 : 0.26);
  const rot = (r.range(-1, 1) * 3 + 2) * (0.5 + I);
  const border = u * 2.4;
  const titleText = hl.lines.map((l) => l.text).join(" & ");
  const titleFont = hl.lines[0].font;
  const ts = fs(titleText, titleFont, W * (t < 1.1 ? 0.34 : 0.86), Math.min(W * 0.17, H * 0.14));

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? (
        <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />
      ) : (
        <g opacity={0.95}>
          {Array.from({ length: Math.ceil(W / (u * 14)) + 1 }, (_, i) =>
            Array.from({ length: Math.ceil(H / (u * 14)) + 1 }, (_, j) => (
              <FolkFlower key={`${i}-${j}`} x={i * u * 14 + (j % 2) * u * 7} y={j * u * 14} s={u * 3.4} petals={8} c1={pal.pop} c2={pal.paper} c3={pal.accent} rot={0} />
            )),
          )}
        </g>
      )}
      <rect width={W} height={H} fill={pal.paper} opacity={0.35} />

      {t < 1.1 ? (
        <g>
          {(hl.lines.length === 1 ? hl.lines[0].text.split(" ").map((text) => ({ ...hl.lines[0], text })) : hl.lines).map((l, i) => (
            <T key={i} x={W * 0.06} y={H * 0.32 + i * W * 0.13} font={l.font} size={fs(l.text, l.font, W * 0.33, W * 0.12)} fill={pal.accent}>
              {l.text}
            </T>
          ))}
        </g>
      ) : (
        <T x={W / 2} y={H * (t > 1.6 ? 0.2 : 0.17)} font={titleFont} size={ts} fill={pal.accent} anchor="middle" stroke={pal.paper} sw={u * 0.8}>
          {titleText}
        </T>
      )}
      <T x={t < 1.1 ? W * 0.06 : W / 2} y={H * (t > 1.6 ? 0.1 : t < 1.1 ? 0.12 : 0.08)} font={c.native.show && c.native.title ? nativeSpec(k) : { family: "Old Standard TT", weight: 400, italic: true }} size={c.native.show && c.native.title ? 7 * u : 3.4 * u} fill={pal.ink} anchor={t < 1.1 ? "start" : "middle"} maxW={W * 0.6}>
        {c.native.show && c.native.title ? c.native.title : c.kicker}
      </T>

      <g transform={`rotate(${rot} ${px + pw / 2} ${py + ph / 2})`}>
        <rect x={px - border + u} y={py - border + u * 1.4} width={pw + border * 2} height={ph + border * 3.4} fill={pal.ink} opacity={0.35} />
        <rect x={px - border} y={py - border} width={pw + border * 2} height={ph + border * 3.4} fill="#f4ecd8" />
        <defs>
          <clipPath id={id("ph")}>
            <rect x={px} y={py} width={pw} height={ph} />
          </clipPath>
        </defs>
        {k.photo ? (
          <PhotoImage k={k} box={{ x: px, y: py, w: pw, h: ph }} clip={`url(#${id("ph")})`} />
        ) : (
          <g clipPath={`url(#${id("ph")})`}>
            <rect x={px} y={py} width={pw} height={ph} fill="#b59a73" />
            <path d={`M${px},${py + ph * 0.72} Q${px + pw / 2},${py + ph * 0.6} ${px + pw},${py + ph * 0.72} L${px + pw},${py + ph} L${px},${py + ph} Z`} fill="#7d6347" />
            <FolkFlower x={px + pw / 2} y={py + ph * 0.42} s={pw * 0.22} petals={8} c1="#e8d8b8" c2="#9b7f5a" c3="#5a4632" />
            <rect x={px} y={py} width={pw} height={ph} fill={`url(#${k.id("vignette")})`} />
          </g>
        )}
        <T x={px + pw / 2} y={py + ph + border * 2.2} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.8 * u} fill="#4a3a2a" anchor="middle" maxW={pw}>
          {[c.city, c.dateShort].filter(Boolean).join(", ")}
        </T>
      </g>

      {t >= 1.1 && (
        <g>
          <g transform={`translate(${px + pw + border} ${py + u * 8}) rotate(-12)`}>
            <circle r={9 * u} fill="none" stroke={pal.accent} strokeWidth={u * 0.6} />
            <circle r={7.6 * u} fill="none" stroke={pal.accent} strokeWidth={u * 0.25} />
            <path d={starPath(1.6 * u)} transform={`translate(0 ${-4.5 * u})`} fill={pal.accent} />
            <T x={0} y={u * 1.2} font={F.body(f)} size={3.2 * u} fill={pal.accent} anchor="middle" upper ls={0.08} maxW={13 * u}>
              {c.dateDots}
            </T>
            <T x={0} y={u * 4.6} font={F.body(f)} size={1.9 * u} fill={pal.accent} anchor="middle" upper ls={0.12} maxW={13 * u}>
              {c.city || "with love"}
            </T>
          </g>
          {hl.sub && (
            <T x={W / 2} y={H * (t > 1.6 ? 0.25 : 0.215)} font={F.body(f)} size={3 * u} fill={pal.ink} anchor="middle" upper ls={0.18}>
              {hl.sub}
            </T>
          )}
        </g>
      )}
      <T x={W / 2} y={H - H * 0.07} font={F.body(f)} size={3.6 * u} fill={pal.ink} anchor="middle" ls={0.12} upper maxW={W * 0.86}>
        {c.dateLong}
      </T>
      <T x={W / 2} y={H - H * 0.04} font={F.body(f)} size={2.5 * u} fill={pal.ink} anchor="middle" ls={0.16} upper maxW={W * 0.86}>
        {[c.time, c.place, c.footer || c.tagline].filter(Boolean).join(" · ")}
      </T>
      <Grain k={k} aged />
    </g>
  );
}

/** Concept 3 — "Trunk Finds": stamps, matchbox label, ticket stub. */
export function ArchiveCollage(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const mb = { x: W * 0.1, y: H * (t > 1.6 ? 0.24 : 0.2), w: W * 0.8, h: Math.min(W * 0.52, H * 0.4) };
  const ticket = { x: W * 0.08, y: mb.y + mb.h + 5 * u, w: W * 0.56, h: Math.min(W * 0.24, H * 0.2) };
  const stamp = (x: number, y: number, s: number, rot: number, fill: string, label: string, sub: string) => {
    const per = Array.from({ length: 10 }, (_, i) => i);
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <rect x={-s / 2} y={-s * 0.6} width={s} height={s * 1.2} fill="#f6efdf" />
        {per.map((i) => (
          <g key={i} fill={pal.paper}>
            <circle cx={-s / 2 + (s / 9) * i} cy={-s * 0.6} r={s * 0.03} />
            <circle cx={-s / 2 + (s / 9) * i} cy={s * 0.6} r={s * 0.03} />
          </g>
        ))}
        <rect x={-s * 0.42} y={-s * 0.5} width={s * 0.84} height={s} fill={fill} />
        <FolkFlower x={0} y={-s * 0.08} s={s * 0.26} petals={6} c1="#f6efdf" c2={fill} c3="#f6efdf" />
        <T x={0} y={s * 0.36} font={F.body(f)} size={s * 0.11} fill="#f6efdf" anchor="middle" upper maxW={s * 0.76}>
          {label}
        </T>
        <T x={s * 0.36} y={-s * 0.36} font={F.title(f)} size={s * 0.13} fill="#f6efdf" anchor="end">
          {sub}
        </T>
      </g>
    );
  };
  const initials = `${c.a[0] ?? ""}${c.b[0] ?? ""}`;
  const mbFont = hl.lines[0].font;
  const mbText = hl.lines.map((l) => l.text).join(" & ");

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art && <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />}

      {/* matchbox label */}
      <g transform={`rotate(${-1.5 * (0.5 + I)} ${mb.x + mb.w / 2} ${mb.y + mb.h / 2})`}>
        <rect x={mb.x + u} y={mb.y + u * 1.4} width={mb.w} height={mb.h} fill={pal.ink} opacity={0.3} />
        <rect x={mb.x} y={mb.y} width={mb.w} height={mb.h} fill={pal.accent} />
        <rect x={mb.x + u * 1.5} y={mb.y + u * 1.5} width={mb.w - u * 3} height={mb.h - u * 3} fill="none" stroke={pal.pop2} strokeWidth={u * 0.5} />
        <rect x={mb.x + u * 3} y={mb.y + u * 3} width={mb.w - u * 6} height={mb.h - u * 6} fill={pal.pop2} />
        <FlowerField area={{ x: mb.x + u * 3, y: mb.y + u * 3, w: mb.w - u * 6, h: mb.h * 0.3 }} r={r} colors={[pal.accent, pal.pop, pal.accent, pal.pop]} density={0.9} size={0.5} />
        <T x={mb.x + mb.w / 2} y={mb.y + mb.h * 0.62} font={mbFont} size={fs(mbText, mbFont, mb.w * 0.82, mb.h * 0.24)} fill={pal.accent} anchor="middle">
          {mbText}
        </T>
        <T x={mb.x + mb.w / 2} y={mb.y + mb.h * 0.77} font={F.body(f)} size={2.6 * u} fill={pal.ink} anchor="middle" upper ls={0.25} maxW={mb.w * 0.8}>
          {hl.sub || c.kicker}
        </T>
        <T x={mb.x + mb.w / 2} y={mb.y + mb.h * 0.88} font={F.body(f)} size={2 * u} fill={pal.ink} anchor="middle" upper ls={0.3} maxW={mb.w * 0.8} opacity={0.75}>
          {"Safety matches · strike with love"}
        </T>
      </g>

      {/* ticket stub */}
      <g transform={`rotate(${3 + I * 3} ${ticket.x + ticket.w / 2} ${ticket.y + ticket.h / 2})`}>
        <path
          d={`M${ticket.x},${ticket.y} h${ticket.w} v${ticket.h * 0.35} a${ticket.h * 0.15},${ticket.h * 0.15} 0 0 0 0,${ticket.h * 0.3} v${ticket.h * 0.35} h${-ticket.w} v${-ticket.h * 0.35} a${ticket.h * 0.15},${ticket.h * 0.15} 0 0 0 0,${-ticket.h * 0.3} Z`}
          fill={pal.pop2}
          stroke={pal.ink}
          strokeWidth={u * 0.3}
        />
        <line x1={ticket.x + ticket.w * 0.72} x2={ticket.x + ticket.w * 0.72} y1={ticket.y + u} y2={ticket.y + ticket.h - u} stroke={pal.ink} strokeDasharray={`${u} ${u}`} strokeWidth={u * 0.3} />
        <T x={ticket.x + u * 4} y={ticket.y + ticket.h * 0.3} font={F.body(f)} size={2.2 * u} fill={pal.ink} upper ls={0.3}>
          {"Admit all · no. 0001"}
        </T>
        <T x={ticket.x + u * 4} y={ticket.y + ticket.h * 0.62} font={F.title(f)} size={fs(c.dateLong, F.title(f), ticket.w * 0.62, 5 * u)} fill={pal.accent}>
          {c.dateLong}
        </T>
        <T x={ticket.x + u * 4} y={ticket.y + ticket.h * 0.85} font={F.body(f)} size={2.2 * u} fill={pal.ink} upper ls={0.1} maxW={ticket.w * 0.62}>
          {[c.time, c.venue].filter(Boolean).join(" · ")}
        </T>
        <T x={ticket.x + ticket.w * 0.86} y={ticket.y + ticket.h * 0.62} font={F.title(f)} size={6 * u} fill={pal.ink} anchor="middle">
          {initials}
        </T>
      </g>

      {stamp(W * 0.8, ticket.y + ticket.h * 0.4, W * 0.22, 8, pal.pop, c.city || "India", "₹1")}
      {stamp(W * 0.82, mb.y - u * 2, W * 0.16, -10, pal.accent, "Par Avion", "25p")}

      <T x={W * 0.08} y={H * (t > 1.6 ? 0.12 : 0.1)} font={c.native.show && c.native.title ? nativeSpec(k) : { family: "Old Standard TT", weight: 400, italic: true }} size={c.native.show && c.native.title ? 9 * u : 4 * u} fill={pal.ink} maxW={W * 0.6}>
        {c.native.show && c.native.title ? c.native.title : c.kicker}
      </T>
      {c.native.show && c.native.a && c.native.b && (
        <T x={W * 0.08} y={H * (t > 1.6 ? 0.12 : 0.1) + 6 * u} font={nativeSpec(k)} size={4 * u} fill={pal.accent} maxW={W * 0.6}>
          {`${c.native.a} · ${c.native.b}`}
        </T>
      )}

      {t > 1.15 && (
        <g>
          <Rule x1={W * 0.08} x2={W * 0.92} y={H * 0.88} color={pal.ink} u={u} />
          <T x={W / 2} y={H * 0.93} font={F.body(f)} size={2.8 * u} fill={pal.ink} anchor="middle" upper ls={0.16} maxW={W * 0.84}>
            {[c.place, c.footer || c.tagline].filter(Boolean).join(" · ")}
          </T>
        </g>
      )}
      <Grain k={k} aged />
    </g>
  );
}
