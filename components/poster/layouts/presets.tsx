"use client";

// Layouts for the three OpenAI art-direction presets. With AI artwork these are
// mostly a typographic overlay (the artwork already holds the portrait and the
// flowers); in mock mode they draw a procedural stand-in. The concept slots are
// the presets' variations, so each treatment shifts composition, not just colour.

import {
  archPath,
  ArtImage,
  Barcode,
  Bloom,
  Defs,
  ExtText,
  F,
  FlowerField,
  FolkFlower,
  fs,
  Grain,
  headline,
  Lotus,
  nativeSpec,
  PhotoImage,
  Punches,
  starPath,
  T,
  tall,
  Tape,
  tornRect,
  type Kit,
} from "../kit";

/** Soft colour wash so overlay type stays legible on busy artwork. */
function Scrim({ k, from, to, color, max = 0.85, id }: { k: Kit; from: number; to: number; color: string; max?: number; id: string }) {
  const gid = k.id(id);
  const down = from < to;
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={gid} x1="0" y1={down ? "0" : "1"} x2="0" y2={down ? "1" : "0"}>
          <stop offset="0" stopColor={color} stopOpacity={max} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={Math.min(from, to)} width={k.W} height={Math.abs(to - from)} fill={`url(#${gid})`} />
    </g>
  );
}

function detailsLine(k: Kit) {
  const { c } = k;
  return [c.time, c.place].filter(Boolean).join("  ·  ");
}

/* ---------------------------------------------------------------- Goddess Energy */

function GoddessDraw(k: Kit, variant: "type" | "portrait" | "collage") {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const rebel = variant === "collage";
  const romantic = variant === "portrait";
  const left = rebel ? W * 0.07 : W / 2;
  const anchor = rebel ? "start" : "middle";
  const maxW = W * (rebel ? 0.7 : 0.84);
  const lines = hl.lines.map((l) => ({ ...l, font: l.native ? l.font : romantic ? { ...l.font, italic: true } : l.font }));
  const sizes = lines.map((l) => fs(l.text, l.font, maxW, Math.min(W * 0.2, H * 0.13)));
  let y = H * (t > 1.6 ? 0.15 : t < 1.1 ? 0.12 : 0.13);
  const ys = sizes.map((s) => (y += s * 0.92));
  const titleBottom = ys[ys.length - 1];

  // portrait / arch window in mock mode
  const aw = W * (rebel ? 0.6 : t < 1.1 ? 0.46 : 0.58);
  const ax = rebel ? W * 0.34 : (W - aw) / 2;
  const ay = Math.max(titleBottom + u * 4, H * (t > 1.6 ? 0.34 : 0.36));
  const ah = H - ay - H * (t < 1.1 ? 0.17 : 0.16);
  const arch = archPath(ax, ay, aw, ah, !romantic);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? (
        <>
          <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />
          <Scrim k={k} id="gtop" from={0} to={titleBottom + u * 8} color={pal.paper} max={0.78} />
          <Scrim k={k} id="gbot" from={H} to={H * 0.78} color={pal.paper} max={0.85} />
        </>
      ) : (
        <g>
          {/* Divine: halo + symmetric blooms + lotus guardians. Romantic: roses only. Rebellious: offset, one-sided blooms. */}
          {variant === "type" && <circle cx={ax + aw / 2} cy={ay + aw * 0.45} r={aw * 0.72} fill={pal.accent} opacity={0.22 + I * 0.2} />}
          <Bloom
            cx={rebel ? W * 0.18 : W / 2}
            cy={ay + ah * 0.5}
            rx={rebel ? W * 0.32 : W * 0.6}
            ry={ah * 0.5}
            r={r}
            colors={romantic ? ["#C0392B", "#E8A0A0", pal.ink, "#8E1B1B"] : [pal.accent, pal.ink, pal.pop, "#D9402F"]}
            dark={pal.pop2}
            n={Math.round((rebel ? 14 : 22) + I * 14)}
          />
          <defs>
            <clipPath id={id("garch")}>
              <path d={arch} />
            </clipPath>
          </defs>
          <g transform={rebel ? `rotate(4 ${ax + aw / 2} ${ay + ah / 2})` : undefined}>
            <path d={arch} fill={pal.pop} transform={`translate(${u * 1.2} ${u * 1.2})`} />
            {k.photo ? (
              <PhotoImage k={k} box={{ x: ax, y: ay, w: aw, h: ah }} clip={`url(#${id("garch")})`} />
            ) : (
              <g clipPath={`url(#${id("garch")})`}>
                <rect x={ax} y={ay} width={aw} height={ah} fill={pal.ink} opacity={0.92} />
                <circle cx={ax + aw / 2} cy={ay + ah * 0.42} r={aw * 0.3} fill={pal.accent} opacity={0.9} />
                <Lotus k={k} x={ax + aw / 2} y={ay + ah * 0.8} s={aw * 0.62} tint={romantic ? "#C0392B" : "#E2483A"} leaf={pal.pop2} />
              </g>
            )}
            <path d={arch} fill="none" stroke={pal.pop} strokeWidth={u * 0.8} />
          </g>
          {variant === "type" && (
            <>
              <Lotus k={k} x={ax + u * 1} y={ay + ah * 0.96} s={W * 0.17} rot={-18} tint={pal.accent} leaf={pal.pop2} />
              <Lotus k={k} x={ax + aw - u * 1} y={ay + ah * 0.96} s={W * 0.17} rot={18} tint={pal.accent} leaf={pal.pop2} />
            </>
          )}
          {rebel && (
            <g opacity={0.9}>
              <path d={tornRect(-u * 2, ay + ah * 0.2, W * 0.36, u * 7, r, u * 0.8)} fill={pal.accent} transform={`rotate(-8 ${W * 0.16} ${ay + ah * 0.2})`} />
              <path d={tornRect(W * 0.7, ay - u * 6, W * 0.36, u * 6, r, u * 0.8)} fill={pal.pop2} transform={`rotate(6 ${W * 0.88} ${ay - u * 3})`} />
            </g>
          )}
        </g>
      )}

      <T x={left} y={H * 0.07} font={F.body(f)} size={2.6 * u} fill={pal.ink} anchor={anchor} ls={0.32} upper maxW={W * 0.84}>
        {hl.sub || c.kicker}
      </T>
      {c.native.show && c.native.title && (
        <T x={rebel ? W * 0.93 : W / 2} y={H * 0.07 + 8 * u} font={nativeSpec(k)} size={Math.min(7 * u, fs(c.native.title, nativeSpec(k), W * 0.4, 7 * u))} fill={pal.accent} anchor={rebel ? "end" : "middle"}>
          {c.native.title}
        </T>
      )}
      <g transform={rebel ? `rotate(-3 ${left} ${titleBottom})` : undefined}>
        {lines.map((l, i) => (
          <T key={i} x={left} y={ys[i] + (c.native.show && c.native.title && !rebel ? 4 * u : 0)} font={l.font} size={sizes[i]} fill={i === 0 ? pal.accent : pal.ink} anchor={anchor}>
            {l.text}
          </T>
        ))}
      </g>

      {!k.art && <rect x={0} y={H - H * 0.13} width={W} height={H * 0.13} fill={pal.paper} />}
      <line x1={W * 0.3} x2={W * 0.7} y1={H - H * 0.105} y2={H - H * 0.105} stroke={pal.accent} strokeWidth={u * 0.3} />
      <T x={W / 2} y={H - H * 0.07} font={F.body(f)} size={3.4 * u} fill={pal.ink} anchor="middle" ls={0.16} upper maxW={W * 0.86}>
        {c.dateLong}
      </T>
      <T x={W / 2} y={H - H * 0.04} font={F.body(f)} size={2.4 * u} fill={pal.ink} anchor="middle" ls={0.2} upper maxW={W * 0.86}>
        {[detailsLine(k), c.footer || c.tagline].filter(Boolean).join("  ·  ")}
      </T>
      <Grain k={k} amount={0.8} light={pal.paper === "#5E1414" || pal.paper === "#A61E17"} />
    </g>
  );
}

export const GoddessDivine = (k: Kit) => GoddessDraw(k, "type");
export const GoddessRomantic = (k: Kit) => GoddessDraw(k, "portrait");
export const GoddessRebellious = (k: Kit) => GoddessDraw(k, "collage");

/* ---------------------------------------------------------------- Retro Bollywood */

function RetroDraw(k: Kit, variant: "type" | "portrait" | "collage") {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.names(f));
  const lost = variant === "type";
  const comedy = variant === "collage";
  const folk = [pal.accent, pal.pop, pal.pop2, "#3E6B3A"];

  // Lost Cinema: block title card; others: painted script names.
  const titleFont = lost ? F.title(f) : hl.lines[0].native ? hl.lines[0].font : F.names(f);
  const titleText = hl.lines.length === 2 ? (lost ? `${hl.lines[0].text} & ${hl.lines[1].text}` : `${hl.lines[0].text} & ${hl.lines[1].text}`) : hl.lines[0].text;
  const ts = fs(lost ? titleText.toUpperCase() : titleText, titleFont, W * 0.86, Math.min(W * (lost ? 0.14 : 0.2), H * 0.13));
  const ty = H * (t > 1.6 ? 0.17 : 0.15) + ts * 0.6;

  // cameo window (mock mode)
  const cw = W * (t < 1.1 ? 0.42 : 0.56);
  const ch = cw * 1.22;
  const cx = W / 2;
  const cy = Math.min(H * 0.56, ty + ts * 0.6 + ch / 2 + u * 4);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? (
        <>
          <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />
          <Scrim k={k} id="rtop" from={0} to={ty + ts * 0.7} color={pal.paper} max={0.7} />
          <Scrim k={k} id="rbot" from={H} to={H * 0.8} color={pal.paper} max={0.85} />
        </>
      ) : (
        <g>
          <FlowerField area={{ x: -W * 0.05, y: H * 0.3, w: W * 1.1, h: H * 0.62 }} clear={{ x: cx - cw * 0.5, y: cy - ch * 0.5, w: cw, h: ch }} r={r} colors={folk} density={0.7 + I * 0.7} size={0.8} unit={W} />
          {comedy ? (
            // three little vignette frames instead of one cameo
            [-1, 0, 1].map((i) => {
              const w = W * 0.27;
              const h = w * 1.25;
              const x = W / 2 + i * W * 0.3 - w / 2;
              const yy = cy - h / 2 + (i === 0 ? -u * 5 : u * 4);
              return (
                <g key={i} transform={`rotate(${i * 7} ${x + w / 2} ${yy + h / 2})`}>
                  <rect x={x - u} y={yy - u} width={w + 2 * u} height={h + 2 * u} fill="#F4E8CC" />
                  <defs>
                    <clipPath id={id(`vg${i}`)}>
                      <rect x={x} y={yy} width={w} height={h} />
                    </clipPath>
                  </defs>
                  {k.photo ? (
                    <PhotoImage k={k} box={{ x, y: yy, w, h }} clip={`url(#${id(`vg${i}`)})`} />
                  ) : (
                    <g clipPath={`url(#${id(`vg${i}`)})`}>
                      <rect x={x} y={yy} width={w} height={h} fill={i === 0 ? pal.pop : pal.accent} />
                      <path d={starPath(w * 0.32, 8, 0.55)} transform={`translate(${x + w / 2} ${yy + h * 0.45})`} fill={pal.pop2} />
                    </g>
                  )}
                </g>
              );
            })
          ) : (
            <g>
              <defs>
                <clipPath id={id("cameo")}>
                  <ellipse cx={cx} cy={cy} rx={cw / 2} ry={ch / 2} />
                </clipPath>
              </defs>
              <ellipse cx={cx} cy={cy} rx={cw / 2 + u * 2.2} ry={ch / 2 + u * 2.2} fill={pal.accent} />
              <ellipse cx={cx} cy={cy} rx={cw / 2 + u * 1} ry={ch / 2 + u * 1} fill={pal.pop2} />
              {k.photo ? (
                <PhotoImage k={k} box={{ x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch }} clip={`url(#${id("cameo")})`} />
              ) : (
                <g clipPath={`url(#${id("cameo")})`}>
                  <rect x={cx - cw / 2} y={cy - ch / 2} width={cw} height={ch} fill={pal.pop} />
                  <circle cx={cx} cy={cy + ch * 0.05} r={cw * 0.28} fill={pal.pop2} opacity={0.9} />
                  <FolkFlower x={cx} y={cy + ch * 0.38} s={cw * 0.3} petals={8} c1={pal.accent} c2={pal.pop2} c3={pal.ink} />
                </g>
              )}
            </g>
          )}
        </g>
      )}

      {/* title */}
      <g transform={lost ? undefined : `rotate(-6 ${W / 2} ${ty})`}>
        <ExtText
          x={W / 2}
          y={ty}
          text={lost ? titleText.toUpperCase() : titleText}
          font={titleFont}
          size={ts}
          fill={pal.accent}
          stroke={pal.pop2}
          sw={u * (lost ? 0.6 : 0.9)}
          shadow={pal.pop}
          depth={u * (0.6 + I * 1.2)}
          step={u * 0.22}
        />
      </g>
      <T x={W / 2} y={H * 0.075} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={3.2 * u} fill={pal.ink} anchor="middle" maxW={W * 0.8}>
        {hl.sub || c.kicker}
      </T>
      {c.native.show && c.native.title && (
        <T x={W * 0.92} y={ty + ts * 0.62} font={nativeSpec(k)} size={Math.min(8 * u, fs(c.native.title, nativeSpec(k), W * 0.3, 8 * u))} fill={pal.pop} stroke={pal.pop2} sw={u * 0.5} anchor="end" rotate={-6}>
          {c.native.title}
        </T>
      )}

      {/* billing block */}
      <rect x={W * 0.12} y={H - H * 0.135} width={W * 0.76} height={H * 0.105} fill={pal.pop2} opacity={0.92} />
      <line x1={W * 0.15} x2={W * 0.85} y1={H - H * 0.125} y2={H - H * 0.125} stroke={pal.ink} strokeWidth={u * 0.25} />
      <T x={W / 2} y={H - H * 0.088} font={F.body(f)} size={3.4 * u} fill={pal.ink} anchor="middle" ls={0.14} upper maxW={W * 0.7}>
        {c.dateLong}
      </T>
      <T x={W / 2} y={H - H * 0.058} font={F.body(f)} size={2.3 * u} fill={pal.ink} anchor="middle" ls={0.18} upper maxW={W * 0.7}>
        {[detailsLine(k), c.footer || c.tagline].filter(Boolean).join("  ·  ")}
      </T>
      <line x1={W * 0.15} x2={W * 0.85} y1={H - H * 0.04} y2={H - H * 0.04} stroke={pal.ink} strokeWidth={u * 0.25} />
      <Grain k={k} aged amount={1.1} />
    </g>
  );
}

export const RetroLostCinema = (k: Kit) => RetroDraw(k, "type");
export const RetroClassicRomance = (k: Kit) => RetroDraw(k, "portrait");
export const RetroComedy = (k: Kit) => RetroDraw(k, "collage");

/* ---------------------------------------------------------------- Cult Icon */

function CultDraw(k: Kit, variant: "type" | "portrait" | "collage") {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const mono = variant === "type";
  const under = variant === "collage";
  const lines = hl.lines.map((l) => ({ ...l, text: l.native ? l.text : l.text.toUpperCase() }));
  const sizes = lines.map((l) => fs(l.text, l.font, W * 0.9, H * (t < 1.1 ? 0.24 : 0.27)));
  let y = H * 0.08;
  const ys = sizes.map((s) => (y += s * 0.84));
  const titleBottom = ys[ys.length - 1];

  // portrait slab collides with the lower part of the title
  const pw = W * (mono ? 0.44 : 0.46);
  const py = titleBottom - sizes[sizes.length - 1] * 0.22;
  const ph = H - H * 0.1 - py;
  const px = mono ? (W - pw) / 2 : variant === "portrait" ? W * 0.46 : W * 0.1;
  const ink = pal.ink;
  const title = (
    <g>
      {lines.map((l, i) => (
        <T key={i} x={W / 2} y={ys[i]} font={l.font} size={sizes[i]} fill={pal.accent} anchor="middle">
          {l.text}
        </T>
      ))}
    </g>
  );

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {/* Mock mode: title first, so the portrait slab bites into it (the editorial collision).
          With AI artwork the collision is already in the image, so names go on top and stay legible. */}
      {!k.art && title}
      {k.art ? (
        <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />
      ) : (
        <g>
          <defs>
            <clipPath id={id("cport")}>
              {under ? <path d={tornRect(px, py, pw, ph, r, u * 1.4)} /> : <rect x={px} y={py} width={pw} height={ph} />}
            </clipPath>
            <pattern id={id("cdots")} width={u * 2} height={u * 2} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <circle cx={u} cy={u} r={u * 0.55} fill="#111" />
            </pattern>
            <pattern id={id("cdotsW")} width={u * 1.6} height={u * 1.6} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <circle cx={u * 0.8} cy={u * 0.8} r={u * 0.5} fill="#f4f1ea" />
            </pattern>
          </defs>
          {!mono && <circle cx={variant === "portrait" ? W * 0.3 : W * 0.78} cy={py + ph * 0.35} r={W * 0.2} fill={`url(#${id("cdots")})`} opacity={0.35 + I * 0.3} />}
          {k.photo ? (
            <PhotoImage k={k} box={{ x: px, y: py, w: pw, h: ph }} clip={`url(#${id("cport")})`} />
          ) : (
            <g clipPath={`url(#${id("cport")})`}>
              {/* stand-in until a photo is added: a monochrome halftone bloom */}
              <rect x={px} y={py} width={pw} height={ph} fill="#1a1a1a" />
              <circle cx={px + pw / 2} cy={py + ph * 0.45} r={pw * 0.42} fill={`url(#${id("cdotsW")})`} />
              <Lotus k={k} x={px + pw / 2} y={py + ph * 0.72} s={pw * 0.9} tint="#9a9a9a" />
            </g>
          )}
          {under && <Tape x={px + pw * 0.5} y={py} w={18 * u} rot={-4} />}
          {variant === "portrait" && <Lotus k={k} x={px - u * 1} y={py + ph * 0.78} s={W * 0.26} rot={-12} tint={pal.pop} leaf="#9CC3FF" />}
          {under && <rect x={px + pw - u * 4} y={py + ph * 0.62} width={u * 9} height={u * 9} fill={pal.pop2 === "#111111" ? pal.pop : pal.pop2} transform={`rotate(12 ${px + pw} ${py + ph * 0.66})`} />}
        </g>
      )}

      {k.art && title}
      <T x={W * 0.965} y={H * 0.16} font={F.body(f)} size={2.3 * u} fill={pal.accent === "#1E46D6" ? ink : pal.accent} rotate={90} ls={0.14} upper maxW={H * 0.5}>
        {["A wedding", c.city, c.dateLong.split(" ").pop()].filter(Boolean).join(" · ")}
      </T>
      {c.native.show && c.native.title && (
        <T x={W * 0.06} y={H - H * 0.13} font={nativeSpec(k)} size={Math.min(8 * u, fs(c.native.title, nativeSpec(k), W * 0.4, 8 * u))} fill={pal.accent}>
          {c.native.title}
        </T>
      )}
      <rect x={0} y={H - H * 0.095} width={W} height={H * 0.095} fill={pal.paper} />
      <T x={W * 0.06} y={H - H * 0.05} font={F.body(f)} size={2.7 * u} fill={pal.accent} ls={0.12} upper maxW={W * 0.62}>
        {[c.dateLong, c.time].filter(Boolean).join(" · ")}
      </T>
      <T x={W * 0.06} y={H - H * 0.022} font={{ family: "Instrument Serif", italic: true }} size={3 * u} fill={pal.accent} maxW={W * 0.62}>
        {[c.place, c.footer || c.tagline].filter(Boolean).join(" — ")}
      </T>
      <g transform={`translate(${W * 0.8} ${H - H * 0.07})`}>
        <rect x={-u} y={-u} width={14 * u} height={6 * u} fill="#fff" />
        <Barcode x={0} y={0} w={12 * u} h={4 * u} color="#111" r={r} />
      </g>
      {!mono && <Punches k={k} color={pal.pop} r={3.5 * u} />}
      <Grain k={k} amount={under ? 1 : 0.5} />
    </g>
  );
}

export const CultMonochrome = (k: Kit) => CultDraw(k, "type");
export const CultPopCulture = (k: Kit) => CultDraw(k, "portrait");
export const CultUnderground = (k: Kit) => CultDraw(k, "collage");
