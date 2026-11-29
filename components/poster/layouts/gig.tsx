"use client";

import {
  ArtImage,
  Defs,
  F,
  fs,
  Grain,
  headline,
  heartPath,
  nativeSpec,
  PhotoImage,
  scallopPath,
  scheduleLines,
  starPath,
  T,
  tall,
  Tape,
  tornRect,
  type Kit,
} from "../kit";

/** Hand-drawn marker star / arrow scribbles. */
function Scribbles({ k, n }: { k: Kit; n: number }) {
  const { W, H, r, pal } = k;
  const u = W / 100;
  return (
    <g fill="none" stroke={pal.ink} strokeWidth={u * 0.5} strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const x = r.range(W * 0.06, W * 0.94);
        const y = r.range(H * 0.05, H * 0.95);
        const s = r.range(2.5, 5) * u;
        return r.chance(0.6) ? (
          <path key={i} d={starPath(s, 5, 0.42)} transform={`translate(${x} ${y}) rotate(${r.range(-20, 20)})`} />
        ) : (
          <path key={i} d={`M${x},${y} q${s * 2},${-s} ${s * 4},0 m${-s},${-s * 0.6} l${s},${s * 0.6} l${-s * 0.9},${s * 0.7}`} />
        );
      })}
    </g>
  );
}

function HalftoneBlobs({ k }: { k: Kit }) {
  const { W, H, r, pal, id } = k;
  const blobs = Array.from({ length: 3 }, () => ({ x: r.range(-0.1, 1.1) * W, y: r.pick([r.range(-0.05, 0.25), r.range(0.75, 1.05)]) * H, s: r.range(0.25, 0.45) * W }));
  return (
    <g>
      <defs>
        <pattern id={id("pinkdots")} width={W / 55} height={W / 55} patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <circle cx={W / 110} cy={W / 110} r={W / 190} fill={pal.accent} />
        </pattern>
      </defs>
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.s} fill={`url(#${id("pinkdots")})`} />
      ))}
    </g>
  );
}

/** Concept 1 — "Headliners": the couple as a stacked line-up, two-ink misregistration. */
export function GigType(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const off = u * (0.4 + I * 1.4);
  const left = W * 0.06;
  const maxW = W * 0.88;
  const lines = hl.lines.map((l) => ({ ...l, text: l.native ? l.text : l.text.toUpperCase() }));
  const sizes = lines.map((l) => fs(l.text, l.font, maxW, Math.min(W * 0.4, H * 0.24)));
  let y = H * (t > 1.6 ? 0.26 : 0.22);
  const ys = sizes.map((s, i) => {
    y += s * (i === 0 ? 0.78 : 0.92);
    return y;
  });
  const after = ys[ys.length - 1];
  const sched = scheduleLines(c, t > 1.5 ? 5 : 3).filter((s) => !c.focus || s.name !== c.focus.name);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      {k.art ? <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} opacity={0.9} /> : <HalftoneBlobs k={k} />}

      <T x={left} y={H * 0.1} font={F.body(f)} size={3.2 * u} fill={pal.ink} ls={0.08} upper maxW={maxW * 0.7}>
        {c.kicker}
      </T>
      <T x={left} y={H * 0.1 + 5 * u} font={F.body(f)} size={3.2 * u} fill={pal.ink} ls={0.08} upper maxW={maxW * 0.7}>
        {hl.sub ? hl.sub : "Live · One night only"}
      </T>

      {/* misregistered title: pop layer offset under accent layer */}
      {lines.map((l, i) => (
        <g key={i}>
          <T x={left + off} y={ys[i] + off} font={l.font} size={sizes[i]} fill={pal.pop} opacity={0.9}>
            {l.text}
          </T>
          <T x={left} y={ys[i]} font={l.font} size={sizes[i]} fill={pal.accent} opacity={0.92}>
            {l.text}
          </T>
        </g>
      ))}
      {lines.length === 2 && (
        <T x={W * 0.9} y={ys[0] + sizes[1] * 0.25} font={{ family: "Permanent Marker" }} size={Math.max(8 * u, sizes[0] * 0.3)} fill={pal.ink} anchor="end" rotate={-8}>
          {"+"}
        </T>
      )}

      {/* date scrawl */}
      <T x={left} y={after + 11 * u} font={{ family: "Permanent Marker" }} size={Math.min(10 * u, fs(c.dateLong, { family: "Permanent Marker" }, W * 0.62, 10 * u))} fill={pal.ink} rotate={-3}>
        {c.dateLong}
      </T>

      {/* sticker */}
      <g transform={`translate(${W * 0.8} ${after + 10 * u}) rotate(${r.range(-15, 15)})`}>
        <path d={scallopPath(10 * u)} fill={pal.pop2 === pal.ink ? pal.accent : pal.pop2} stroke={pal.ink} strokeWidth={u * 0.4} />
        {c.native.show && c.native.title ? (
          <T x={0} y={u * 1.8} font={nativeSpec(k)} size={Math.min(6 * u, fs(c.native.title, nativeSpec(k), 15 * u, 6 * u))} fill={pal.ink} anchor="middle">
            {c.native.title}
          </T>
        ) : (
          <>
            <T x={0} y={-u * 0.5} font={F.title(f)} size={4 * u} fill={pal.ink} anchor="middle">
              FREE
            </T>
            <T x={0} y={u * 3.6} font={F.body(f)} size={2.2 * u} fill={pal.ink} anchor="middle" upper>
              entry
            </T>
          </>
        )}
      </g>

      {/* line-up */}
      <line x1={left} x2={W - left} y1={H * 0.79} y2={H * 0.79} stroke={pal.ink} strokeWidth={u * 0.5} />
      {sched.length > 0 && t > 1.2 && (
        <g>
          {sched.map((s, i) => (
            <T key={i} x={left} y={H * 0.79 - (sched.length - i) * 4.6 * u + u} font={F.body(f)} size={3 * u} fill={pal.ink} upper maxW={maxW}>
              {`${s.name}  ${s.when ? "— " + s.when : ""}`}
            </T>
          ))}
        </g>
      )}
      <T x={left} y={H * 0.79 + 6 * u} font={F.title(f)} size={5 * u} fill={pal.ink} upper maxW={maxW}>
        {c.venue || c.city}
      </T>
      <T x={left} y={H * 0.79 + 11 * u} font={F.body(f)} size={3 * u} fill={pal.ink} upper maxW={maxW} ls={0.06}>
        {[c.city !== c.venue ? c.city : "", c.time ? `Doors ${c.time}` : ""].filter(Boolean).join("  /  ")}
      </T>
      {(c.footer || c.tagline) && (
        <T x={left} y={H - 4 * u} font={F.body(f)} size={2.4 * u} fill={pal.ink} maxW={maxW} opacity={0.75}>
          {c.footer || c.tagline}
        </T>
      )}
      <Tape x={W * 0.12} y={u * 2} w={18 * u} rot={-8} />
      <Tape x={W * 0.88} y={u * 2} w={18 * u} rot={10} />
      <Scribbles k={k} n={Math.round(1 + I * 4)} />
      <Grain k={k} amount={1.2} light={false} />
    </g>
  );
}

/** Concept 2 — "Xeroxed": halftone photo, torn and taped, line-up running vertically. */
export function GigPortrait(k: Kit) {
  const { W, H, pal, f, c, r, I, id } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const box = { x: W * 0.2, y: H * 0.1, w: W * 0.72, h: H * (t < 1.1 ? 0.62 : t > 1.6 ? 0.55 : 0.6) };
  const torn = tornRect(box.x, box.y, box.w, box.h, r, u * 1.2);
  const rot = r.range(-3, 3) * (0.4 + I);
  const vertical = hl.lines.map((l) => (l.native ? l.text : l.text.toUpperCase())).join(hl.lines.length === 2 ? " + " : "");
  const vs = fs(vertical, hl.lines[0].font, H * 0.84, W * 0.16);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      <defs>
        <clipPath id={id("torn")}>
          <path d={torn} />
        </clipPath>
      </defs>
      <g transform={`rotate(${rot} ${box.x + box.w / 2} ${box.y + box.h / 2})`}>
        <path d={torn} fill={pal.accent} transform={`translate(${u * 1.5} ${u * 1.5})`} />
        <path d={torn} fill={pal.ink} />
        {k.photo ? (
          <PhotoImage k={k} box={box} clip={`url(#${id("torn")})`} />
        ) : k.art ? (
          <ArtImage k={k} box={box} clip={`url(#${id("torn")})`} />
        ) : (
          <g clipPath={`url(#${id("torn")})`}>
            <rect {...{ x: box.x, y: box.y, width: box.w, height: box.h }} fill={pal.paper} />
            <defs>
              <pattern id={id("ht")} width={u * 2.2} height={u * 2.2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <circle cx={u * 1.1} cy={u * 1.1} r={u * 0.75} fill={pal.ink} />
              </pattern>
              <radialGradient id={id("htfade")}>
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#000" />
              </radialGradient>
              <mask id={id("htmask")}>
                <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${id("htfade")})`} />
              </mask>
            </defs>
            <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${id("ht")})`} mask={`url(#${id("htmask")})`} />
            <path d={heartPath(box.w * 0.36)} transform={`translate(${box.x + box.w / 2} ${box.y + box.h * 0.5})`} fill={pal.accent} opacity={0.9} />
          </g>
        )}
        <Tape x={box.x + box.w * 0.1} y={box.y} w={16 * u} rot={-20} />
        <Tape x={box.x + box.w * 0.9} y={box.y + box.h} w={16 * u} rot={-15} />
      </g>

      <T x={W * 0.13} y={H * 0.93} font={hl.lines[0].font} size={vs} fill={pal.accent} rotate={-90}>
        {vertical}
      </T>

      <g>
        <T x={box.x} y={box.y + box.h + 10 * u} font={{ family: "Permanent Marker" }} size={Math.min(9 * u, fs(c.dateLong, { family: "Permanent Marker" }, W * 0.7, 9 * u))} fill={pal.ink} rotate={-2}>
          {c.dateLong}
        </T>
        <T x={box.x} y={box.y + box.h + 16 * u} font={F.body(f)} size={3.2 * u} fill={pal.ink} upper ls={0.06} maxW={W * 0.74}>
          {[c.time, c.place].filter(Boolean).join(" / ")}
        </T>
        {hl.sub && (
          <T x={box.x} y={box.y + box.h + 21 * u} font={F.title(f)} size={4 * u} fill={pal.pop} upper maxW={W * 0.74}>
            {hl.sub}
          </T>
        )}
        {c.native.show && c.native.title && (
          <T x={W * 0.94} y={H * 0.075} font={nativeSpec(k)} size={7 * u} fill={pal.pop} anchor="end" maxW={W * 0.5}>
            {c.native.title}
          </T>
        )}
        <T x={box.x} y={H * 0.075} font={F.body(f)} size={2.8 * u} fill={pal.ink} upper ls={0.1} maxW={W * 0.45}>
          {c.kicker}
        </T>
        {(c.footer || c.tagline) && (
          <T x={W * 0.94} y={H - 3.5 * u} font={F.body(f)} size={2.4 * u} fill={pal.ink} anchor="end" maxW={W * 0.7} opacity={0.75}>
            {c.footer || c.tagline}
          </T>
        )}
      </g>
      <Scribbles k={k} n={Math.round(I * 3)} />
      <Grain k={k} amount={1.3} />
    </g>
  );
}

/** Concept 3 — "Lamppost": layered torn flyers, each carrying one piece of the news. */
export function GigCollage(k: Kit) {
  const { W, H, pal, f, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const hl = headline(k, F.title(f));
  const colors = [pal.accent, pal.pop, pal.pop2, pal.paper];
  const flyers = Array.from({ length: Math.round(5 + I * 6) }, (_, i) => ({
    x: r.range(-0.1, 0.8) * W,
    y: r.range(-0.05, 0.85) * H,
    w: r.range(0.3, 0.55) * W,
    h: r.range(0.2, 0.4) * H,
    rot: r.range(-14, 14),
    fill: colors[i % colors.length],
  }));
  const nameBox = { x: W * 0.07, y: H * (t > 1.6 ? 0.25 : 0.2), w: W * 0.86, h: H * (t < 1.1 ? 0.46 : 0.38) };
  const lines = hl.lines.map((l) => ({ ...l, text: l.native ? l.text : l.text.toUpperCase() }));
  const sizes = lines.map((l) => fs(l.text, l.font, nameBox.w * 0.86, nameBox.h * 0.42));
  const torn = tornRect(nameBox.x, nameBox.y, nameBox.w, nameBox.h, r, u);
  const dateBox = { x: W * 0.48, y: nameBox.y + nameBox.h + 3 * u, w: W * 0.46, h: H * 0.14 };
  const venueBox = { x: W * 0.06, y: nameBox.y + nameBox.h + 6 * u, w: W * 0.44, h: H * 0.12 };

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.ink === "#111111" ? "#cfc9bd" : pal.paper} />
      {k.art && <ArtImage k={k} box={{ x: 0, y: 0, w: W, h: H }} />}
      {!k.art &&
        flyers.map((fl, i) => (
          <g key={i} transform={`rotate(${fl.rot} ${fl.x + fl.w / 2} ${fl.y + fl.h / 2})`}>
            <path d={tornRect(fl.x, fl.y, fl.w, fl.h, r, u * 0.8)} fill={fl.fill} opacity={0.95} />
            {i % 2 === 0 && <rect x={fl.x + fl.w * 0.08} y={fl.y + fl.h * 0.1} width={fl.w * 0.84} height={fl.h * 0.8} fill={`url(#${k.id("dots")})`} opacity={0.35} />}
          </g>
        ))}

      <g transform={`rotate(${-2 - I * 2} ${W / 2} ${nameBox.y + nameBox.h / 2})`}>
        <path d={torn} fill={pal.ink} transform={`translate(${u} ${u})`} opacity={0.4} />
        <path d={torn} fill={pal.paper === "#121212" ? "#F1EDE4" : "#fbf8f1"} />
        {lines.map((l, i) => (
          <T key={i} x={nameBox.x + nameBox.w * 0.07} y={nameBox.y + nameBox.h * (lines.length === 2 ? 0.43 + i * 0.42 : 0.62)} font={l.font} size={sizes[i]} fill={i === 0 ? pal.accent : pal.pop === pal.paper ? pal.ink : pal.pop}>
            {l.text}
          </T>
        ))}
        <T x={nameBox.x + nameBox.w * 0.93} y={nameBox.y + nameBox.h * 0.12} font={F.body(f)} size={2.6 * u} fill="#222" anchor="end" upper maxW={nameBox.w * 0.6}>
          {hl.sub || c.kicker}
        </T>
        <Tape x={nameBox.x + nameBox.w / 2} y={nameBox.y} w={20 * u} rot={3} />
      </g>

      <g transform={`rotate(${4 + I * 3} ${dateBox.x + dateBox.w / 2} ${dateBox.y + dateBox.h / 2})`}>
        <rect x={dateBox.x} y={dateBox.y} width={dateBox.w} height={dateBox.h} fill={pal.ink === "#F1EDE4" ? "#F1EDE4" : pal.ink} />
        <T x={dateBox.x + dateBox.w / 2} y={dateBox.y + dateBox.h * 0.48} font={F.title(f)} size={7 * u} fill={pal.accent} anchor="middle" maxW={dateBox.w * 0.86}>
          {c.dateDots}
        </T>
        <T x={dateBox.x + dateBox.w / 2} y={dateBox.y + dateBox.h * 0.78} font={F.body(f)} size={2.6 * u} fill={pal.paper === "#121212" ? "#121212" : pal.paper} anchor="middle" upper maxW={dateBox.w * 0.86}>
          {[c.day, c.time].filter(Boolean).join(" · ")}
        </T>
      </g>
      <g transform={`rotate(${-5} ${venueBox.x + venueBox.w / 2} ${venueBox.y + venueBox.h / 2})`}>
        <rect x={venueBox.x} y={venueBox.y} width={venueBox.w} height={venueBox.h} fill={pal.pop2 === pal.ink ? pal.accent : pal.pop2} />
        <T x={venueBox.x + u * 2.5} y={venueBox.y + venueBox.h * 0.42} font={{ family: "Permanent Marker" }} size={4.2 * u} fill="#1a1a1a" maxW={venueBox.w - 5 * u}>
          {c.venue || c.city}
        </T>
        <T x={venueBox.x + u * 2.5} y={venueBox.y + venueBox.h * 0.75} font={F.body(f)} size={2.5 * u} fill="#1a1a1a" upper maxW={venueBox.w - 5 * u}>
          {c.venue ? c.city : ""}
        </T>
      </g>

      {c.native.show && c.native.title && (
        <g transform={`translate(${W * 0.24} ${H * 0.1}) rotate(-8)`}>
          <path d={scallopPath(11 * u, 14)} fill={pal.accent} />
          <T x={0} y={2 * u} font={nativeSpec(k)} size={Math.min(6.5 * u, fs(c.native.title, nativeSpec(k), 17 * u, 6.5 * u))} fill="#fff" anchor="middle">
            {c.native.title}
          </T>
        </g>
      )}
      {(c.footer || c.tagline) && (
        <g>
          <rect x={W * 0.1} y={H - 9 * u} width={W * 0.8} height={6 * u} fill="#fbf8f1" transform={`rotate(1 ${W / 2} ${H - 6 * u})`} />
          <T x={W / 2} y={H - 4.8 * u} font={F.body(f)} size={2.6 * u} fill="#111" anchor="middle" maxW={W * 0.74}>
            {c.footer || c.tagline}
          </T>
        </g>
      )}
      <Scribbles k={k} n={Math.round(2 + I * 4)} />
      <Grain k={k} amount={1.2} />
    </g>
  );
}
