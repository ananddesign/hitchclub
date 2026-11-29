"use client";

import { archPath, ArtImage, Barcode, Bloom, Defs, F, fs, Grain, headline, Lotus, nativeSpec, PhotoImage, Punches, scheduleLines, T, tall, type Kit } from "../kit";

const serif = { family: "Instrument Serif" };
const serifI = { family: "Instrument Serif", italic: true };

function VerticalLabel({ k, text, x }: { k: Kit; text: string; x: number }) {
  const { H, W, pal, f } = k;
  const u = W / 100;
  return (
    <T x={x} y={H * 0.16} font={F.body(f)} size={2.4 * u} fill={pal.ink} rotate={90} ls={0.12} upper maxW={H * 0.5}>
      {text}
    </T>
  );
}

/** Concept 1 — "Cover Story": names fill the top, one bloom breaks the letterforms. */
export function ArtType(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const lines = hl.lines.map((l) => ({ ...l, text: l.native ? l.text : l.text.toUpperCase() }));
  const maxH = H * (t > 1.6 ? 0.26 : t < 1.1 ? 0.27 : 0.3);
  const sizes = lines.map((l) => fs(l.text, l.font, W * 0.88, maxH));
  let y = H * 0.1;
  const ys = sizes.map((s) => {
    y += s * 0.8;
    const out = y;
    y += s * 0.06;
    return out;
  });
  const bottom = ys[ys.length - 1];
  const year = c.dateLong.split(" ").pop() ?? "";

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art && <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />}
      <T x={W / 2} y={H * 0.065} font={serif} size={4 * u} fill={pal.ink} anchor="middle" maxW={W * 0.8}>
        {hl.sub || c.kicker}
      </T>
      {lines.map((l, i) => (
        <T key={i} x={W / 2} y={ys[i]} font={l.font} size={sizes[i]} fill={pal.accent} anchor="middle">
          {l.text}
        </T>
      ))}
      {!k.art && <Lotus k={k} x={W * (0.24 + r.range(-0.03, 0.03))} y={bottom + H * 0.12} s={W * (0.34 + I * 0.1)} rot={-8} tint={pal.pop} leaf={pal.pop2} />}
      {k.photo && (
        <g>
          <defs>
            <clipPath id={k.id("pp")}>
              <rect x={W * 0.56} y={bottom + 3 * u} width={W * 0.34} height={W * 0.42} />
            </clipPath>
          </defs>
          <PhotoImage k={k} box={{ x: W * 0.56, y: bottom + 3 * u, w: W * 0.34, h: W * 0.42 }} clip={`url(#${k.id("pp")})`} />
        </g>
      )}
      <VerticalLabel k={k} x={W * 0.965} text={["A wedding", c.city, year].filter(Boolean).join(" · ")} />
      {c.native.show && c.native.title && (
        <T x={W * 0.92} y={bottom + 12 * u} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), W * 0.36, 11 * u)} fill={pal.ink} anchor="end">
          {c.native.title}
        </T>
      )}
      <g>
        <T x={W * 0.92} y={H - H * 0.13} font={serif} size={7 * u} fill={pal.ink} anchor="end" maxW={W * 0.6}>
          {c.dateLong}
        </T>
        <T x={W * 0.92} y={H - H * 0.09} font={F.body(f)} size={2.5 * u} fill={pal.ink} anchor="end" ls={0.14} upper maxW={W * 0.6}>
          {[c.day, c.time].filter(Boolean).join(" · ")}
        </T>
        <T x={W * 0.92} y={H - H * 0.065} font={F.body(f)} size={2.5 * u} fill={pal.ink} anchor="end" ls={0.14} upper maxW={W * 0.6}>
          {c.place}
        </T>
        {(c.footer || c.tagline) && (
          <T x={W * 0.08} y={H - H * 0.035} font={serifI} size={3 * u} fill={pal.ink} maxW={W * 0.55}>
            {c.footer || c.tagline}
          </T>
        )}
      </g>
      <g transform={`translate(${W * 0.8} ${H - H * 0.045})`}>
        <rect x={-u} y={-u} width={14 * u} height={6 * u} fill="#fff" />
        <Barcode x={0} y={0} w={12 * u} h={4 * u} color="#111" r={r} />
      </g>
      <Punches k={k} color={pal.pop2} r={4 * u} />
      <Grain k={k} amount={0.5} />
    </g>
  );
}

/** Concept 2 — "The Face of the Season": portrait overlaps a giant title. */
export function ArtPortrait(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const title = hl.lines.map((l) => (l.native ? l.text : l.text.toUpperCase())).join(hl.lines.length === 2 ? "+" : "");
  const tFont = hl.lines[0].font;
  const ts = fs(title, tFont, W * 0.9, H * (t < 1.1 ? 0.3 : 0.34));
  const ty = H * 0.1 + ts * 0.8;
  const pw = W * (t < 1.1 ? 0.46 : 0.58);
  const ph = H * (t > 1.6 ? 0.5 : t < 1.1 ? 0.6 : 0.56);
  const px = (W - pw) / 2 + W * 0.04;
  const py = H - ph - H * 0.08;
  const arch = archPath(px, py, pw, ph + H * 0.1, false);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      <T x={W / 2} y={H * 0.075} font={serif} size={3.8 * u} fill={pal.ink} anchor="middle" maxW={W * 0.8}>
        {hl.sub || c.kicker}
      </T>
      <T x={W / 2} y={ty} font={tFont} size={ts} fill={pal.accent} anchor="middle">
        {title}
      </T>
      <defs>
        <clipPath id={id("arch")}>
          <path d={arch} />
        </clipPath>
      </defs>
      
      {k.photo ? (
        <PhotoImage k={k} box={{ x: px, y: py, w: pw, h: ph + H * 0.1 }} clip={`url(#${id("arch")})`} />
      ) : k.art ? (
        <ArtImage k={k} box={{ x: px, y: py, w: pw, h: ph + H * 0.1 }} clip={`url(#${id("arch")})`} />
      ) : (
        <g clipPath={`url(#${id("arch")})`}>
          <rect x={px} y={py} width={pw} height={ph + H * 0.1} fill={pal.ink} opacity={0.88} />
          <Bloom cx={px + pw / 2} cy={py + ph * 0.75} rx={pw * 0.8} ry={ph * 0.5} r={r} colors={[pal.pop, "#f4f1ea", pal.pop2]} dark={pal.paper} n={20} />
        </g>
      )}
      <Lotus k={k} x={px - W * 0.02} y={py + ph * 0.55} s={W * (0.26 + I * 0.08)} rot={-14} tint={pal.pop} leaf={pal.pop2} />
      <VerticalLabel k={k} x={W * 0.94} text={["A wedding", c.city].filter(Boolean).join(" · ")} />
      {c.native.show && c.native.title && (
        <T x={W * 0.06} y={py + 4 * u} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), px - W * 0.08, 9 * u)} fill={pal.ink}>
          {c.native.title}
        </T>
      )}
      <rect x={0} y={H - H * 0.08} width={W} height={H * 0.08} fill={pal.paper} />
      <T x={W * 0.06} y={H - H * 0.035} font={F.body(f)} size={2.7 * u} fill={pal.ink} ls={0.12} upper maxW={W * 0.55}>
        {[c.dateLong, c.time].filter(Boolean).join(" · ")}
      </T>
      <T x={W * 0.94} y={H - H * 0.035} font={serifI} size={3.4 * u} fill={pal.ink} anchor="end" maxW={W * 0.4}>
        {c.place}
      </T>
      <Grain k={k} amount={0.5} />
    </g>
  );
}

/** Concept 3 — "Mood Board": an asymmetric exhibition grid. */
export function ArtCollage(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const m = W * 0.05;
  const gw = W - m * 2;
  const gh = H - m * 2;
  const colA = gw * 0.58;
  const row1 = gh * (t > 1.6 ? 0.36 : 0.42);
  const row2 = gh * (t > 1.6 ? 0.3 : 0.32);
  const hl = headline(k, serifI);
  const [dd, mm] = c.dateDots.split(".");
  const big = `${dd ?? ""}.${mm ?? ""}`;
  const sched = scheduleLines(c, t > 1.5 ? 5 : 3);
  const line = { stroke: pal.ink, strokeWidth: u * 0.25 };
  const ink2 = pal.accent;

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {/* tile: image */}
      <defs>
        <clipPath id={id("t1")}>
          <rect x={m + colA} y={m} width={gw - colA} height={row1 + row2} />
        </clipPath>
      </defs>
      {k.photo ? (
        <PhotoImage k={k} box={{ x: m + colA, y: m, w: gw - colA, h: row1 + row2 }} clip={`url(#${id("t1")})`} />
      ) : k.art ? (
        <ArtImage k={k} box={{ x: m + colA, y: m, w: gw - colA, h: row1 + row2 }} clip={`url(#${id("t1")})`} />
      ) : (
        <g clipPath={`url(#${id("t1")})`}>
          <rect x={m + colA} y={m} width={gw - colA} height={row1 + row2} fill={pal.pop} />
          <Bloom cx={m + colA + (gw - colA) / 2} cy={m + (row1 + row2) * 0.5} rx={(gw - colA) * 0.9} ry={(row1 + row2) * 0.45} r={r} colors={[pal.accent, "#f4f1ea", pal.pop2]} dark={pal.ink} n={Math.round(18 + I * 14)} />
        </g>
      )}
      {/* tile: names */}
      <T x={m + 3 * u} y={m + 6 * u} font={F.body(f)} size={2.2 * u} fill={pal.ink} ls={0.2} upper maxW={colA - 6 * u}>
        {c.kicker}
      </T>
      {hl.lines.map((l, i) => (
        <T key={i} x={m + 3 * u} y={m + row1 * (hl.lines.length === 2 ? 0.45 + i * 0.36 : 0.7)} font={l.native ? l.font : serifI} size={fs(l.text, l.native ? l.font : serifI, colA - 8 * u, row1 * 0.36)} fill={ink2}>
          {l.text}
        </T>
      ))}
      {hl.sub && (
        <T x={m + 3 * u} y={m + row1 - 3 * u} font={F.body(f)} size={2.4 * u} fill={pal.ink} ls={0.14} upper maxW={colA - 6 * u}>
          {hl.sub}
        </T>
      )}
      {/* tile: date numerals */}
      <T x={m + 2 * u} y={m + row1 + row2 * 0.86} font={F.title(f)} size={fs(big, F.title(f), colA - 6 * u, row2 * 0.95)} fill={pal.ink}>
        {big}
      </T>
      {/* bottom row: catalogue */}
      <T x={m + 3 * u} y={m + row1 + row2 + 6 * u} font={F.body(f)} size={2.2 * u} fill={pal.ink} ls={0.2} upper>
        {"Programme"}
      </T>
      {sched.map((s, i) => (
        <g key={i}>
          <T x={m + 3 * u} y={m + row1 + row2 + 12 * u + i * 6 * u} font={serif} size={4 * u} fill={pal.ink} maxW={colA * 0.45}>
            {s.name}
          </T>
          <T x={m + colA - 3 * u} y={m + row1 + row2 + 12 * u + i * 6 * u} font={F.body(f)} size={2.2 * u} fill={pal.ink} anchor="end" upper maxW={colA * 0.5}>
            {s.when}
          </T>
        </g>
      ))}
      <T x={m + colA + 3 * u} y={m + row1 + row2 + 6 * u} font={F.body(f)} size={2.2 * u} fill={pal.ink} ls={0.2} upper>
        {"Venue"}
      </T>
      <T x={m + colA + 3 * u} y={m + row1 + row2 + 12 * u} font={serif} size={4.2 * u} fill={pal.ink} maxW={gw - colA - 6 * u}>
        {c.venue || c.city}
      </T>
      <T x={m + colA + 3 * u} y={m + row1 + row2 + 17 * u} font={F.body(f)} size={2.2 * u} fill={pal.ink} upper ls={0.1} maxW={gw - colA - 6 * u}>
        {[c.venue ? c.city : "", c.time].filter(Boolean).join(" · ")}
      </T>
      {c.native.show && c.native.title && (
        <T x={m + colA + 3 * u} y={m + gh - 5 * u} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), gw - colA - 6 * u, 12 * u)} fill={ink2}>
          {c.native.title}
        </T>
      )}
      {(c.footer || c.tagline) && (
        <T x={m + 3 * u} y={m + gh - 3 * u} font={serifI} size={3 * u} fill={pal.ink} maxW={colA - 6 * u}>
          {c.footer || c.tagline}
        </T>
      )}
      {/* grid rules */}
      <rect x={m} y={m} width={gw} height={gh} fill="none" {...line} />
      <line x1={m + colA} x2={m + colA} y1={m} y2={m + gh} {...line} />
      <line x1={m} x2={m + colA} y1={m + row1} y2={m + row1} {...line} />
      <line x1={m} x2={m + gw} y1={m + row1 + row2} y2={m + row1 + row2} {...line} />
      <Grain k={k} amount={0.45} />
    </g>
  );
}
