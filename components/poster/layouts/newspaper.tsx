"use client";

import type { ReactNode } from "react";
import { ArtImage, Bloom, Defs, F, fs, Grain, headline, nativeSpec, PhotoImage, scallopPath, scheduleLines, T, tall, tornRect, type Kit, type Box } from "../kit";

function Masthead({ k, y }: { k: Kit; y: number }) {
  const { W, pal, f, c } = k;
  const u = W / 100;
  const name = "The Shaadi Times";
  const mast = { family: f.title === "UnifrakturMaguntia" ? "UnifrakturMaguntia" : "UnifrakturMaguntia" };
  const s = fs(name, mast, W * (c.native.show && c.native.title ? 0.66 : 0.86), 13 * u);
  return (
    <g>
      <T x={c.native.show && c.native.title ? W * 0.06 : W / 2} y={y} font={mast} size={s} fill={pal.ink} anchor={c.native.show && c.native.title ? "start" : "middle"}>
        {name}
      </T>
      {c.native.show && c.native.title && (
        <T x={W * 0.94} y={y} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), W * 0.24, s * 0.9)} fill={pal.ink} anchor="end">
          {c.native.title}
        </T>
      )}
      <line x1={W * 0.05} x2={W * 0.95} y1={y + 2.2 * u} y2={y + 2.2 * u} stroke={pal.ink} strokeWidth={u * 0.5} />
      <line x1={W * 0.05} x2={W * 0.95} y1={y + 3 * u} y2={y + 3 * u} stroke={pal.ink} strokeWidth={u * 0.15} />
      <T x={W * 0.05} y={y + 5.6 * u} font={{ family: "Old Standard TT", weight: 700 }} size={1.9 * u} fill={pal.ink} upper ls={0.1}>
        {"Vol. I · No. 1"}
      </T>
      <T x={W / 2} y={y + 5.6 * u} font={{ family: "Old Standard TT", weight: 700 }} size={1.9 * u} fill={pal.ink} anchor="middle" upper ls={0.1} maxW={W * 0.42}>
        {[c.day, c.dateLong, c.city].filter(Boolean).join(" · ")}
      </T>
      <T x={W * 0.95} y={y + 5.6 * u} font={{ family: "Old Standard TT", weight: 700 }} size={1.9 * u} fill={pal.ink} anchor="end" upper ls={0.1}>
        {"Price: your presence"}
      </T>
      <line x1={W * 0.05} x2={W * 0.95} y1={y + 7.2 * u} y2={y + 7.2 * u} stroke={pal.ink} strokeWidth={u * 0.15} />
    </g>
  );
}

function headlineText(k: Kit) {
  const { c } = k;
  const hl = headline(k, { family: "Playfair Display", weight: 900 });
  if (c.headline) return { text: c.headline.toUpperCase(), font: hl.lines[0].font };
  if (c.feature) {
    const verb = c.assetKind === "thank-you" ? "" : c.assetKind === "save-the-date" ? "" : " Tonight";
    return { text: `${c.feature}${verb}`.toUpperCase(), font: hl.lines[0].font };
  }
  if (hl.lines[0].native) return { text: `${hl.lines[0].text} ♥ ${hl.lines[1].text}`, font: hl.lines[0].font };
  return { text: `${c.a} & ${c.b} to wed`.toUpperCase(), font: hl.lines[0].font };
}

function Picture({ k, box, clipId }: { k: Kit; box: Box; clipId: string }) {
  const { pal, r } = k;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} />
        </clipPath>
      </defs>
      {k.photo ? (
        <PhotoImage k={k} box={box} clip={`url(#${clipId})`} />
      ) : k.art ? (
        <g style={{ filter: "grayscale(1)" }}>
          <ArtImage k={k} box={box} clip={`url(#${clipId})`} />
        </g>
      ) : (
        <g clipPath={`url(#${clipId})`}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#bdb6a6" />
          <Bloom cx={box.x + box.w / 2} cy={box.y + box.h * 0.55} rx={box.w * 0.7} ry={box.h * 0.6} r={r} colors={["#8a8476", "#5c574d", "#a8a191"]} dark={pal.ink} n={22} />
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${k.id("dots")})`} opacity={0.6} />
        </g>
      )}
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke={pal.ink} strokeWidth={k.W / 400} />
    </g>
  );
}

function Column({ k, x, y, w, items, maxY }: { k: Kit; x: number; y: number; w: number; items: ReturnType<typeof scheduleLines>; maxY: number }) {
  const { pal, W } = k;
  const u = W / 100;
  let cy = y;
  return (
    <g>
      {items.map((it, i) => {
        if (cy > maxY) return null;
        const top = cy;
        cy += 11.5 * u;
        return (
          <g key={i}>
            <T x={x} y={top + 4 * u} font={{ family: "Playfair Display", weight: 900 }} size={4 * u} fill={pal.ink} maxW={w}>
              {it.name}
            </T>
            <T x={x} y={top + 7 * u} font={{ family: "Old Standard TT", weight: 700 }} size={2.1 * u} fill={pal.ink} upper ls={0.08} maxW={w}>
              {it.when}
            </T>
            <T x={x} y={top + 9.6 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.2 * u} fill={pal.ink} maxW={w}>
              {it.where}
            </T>
            <line x1={x} x2={x + w} y1={top + 11.2 * u} y2={top + 11.2 * u} stroke={pal.ink} strokeWidth={u * 0.12} />
          </g>
        );
      })}
    </g>
  );
}

/** Concept 1 — "Front Page". */
export function NewsType(k: Kit) {
  const { W, H, pal, f, c, I } = k;
  const u = W / 100;
  const t = tall(k);
  const top = H * 0.07 + 6 * u;
  const hd = headlineText(k);
  const hs = fs(hd.text, hd.font, W * 0.9, 16 * u);
  const hy = top + 9 * u + hs * 0.85;
  const sub = c.tagline || (c.feature ? `${c.a} & ${c.b}` : "Celebrations planned; everyone they love is invited");
  const bodyTop = hy + 8 * u;
  const picW = W * (t < 1.1 ? 0.5 : 0.56);
  const picH = Math.min(picW * 0.95, H - bodyTop - 16 * u);
  const items = scheduleLines(c, 6);
  const colX = W * 0.05 + picW + 3 * u;

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      <Masthead k={k} y={top} />
      <T x={W / 2} y={hy} font={hd.font} size={hs} fill={pal.ink} anchor="middle">
        {hd.text}
      </T>
      <T x={W / 2} y={hy + 5 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={3.2 * u} fill={pal.ink} anchor="middle" maxW={W * 0.86}>
        {sub}
      </T>
      <Picture k={k} box={{ x: W * 0.05, y: bodyTop, w: picW, h: picH }} clipId={k.id("pic")} />
      <T x={W * 0.05} y={bodyTop + picH + 3 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.1 * u} fill={pal.ink} maxW={picW}>
        {`Pictured: ${c.a} and ${c.b}${c.city ? `, ${c.city}` : ""}.`}
      </T>
      <line x1={colX - 1.5 * u} x2={colX - 1.5 * u} y1={bodyTop} y2={bodyTop + picH} stroke={pal.ink} strokeWidth={u * 0.12} />
      <T x={colX} y={bodyTop + 2 * u} font={{ family: "Old Standard TT", weight: 700 }} size={2 * u} fill={pal.accent === pal.ink ? pal.pop : pal.accent} upper ls={0.2}>
        {"The itinerary"}
      </T>
      <Column k={k} x={colX} y={bodyTop + 3 * u} w={W * 0.95 - colX} items={items} maxY={bodyTop + picH - 11 * u} />

      <rect x={W * 0.05} y={H - 12 * u} width={W * 0.9} height={8 * u} fill={pal.ink} />
      <T x={W / 2} y={H - 7 * u} font={{ family: "Old Standard TT", weight: 700 }} size={2.8 * u} fill={pal.paper} anchor="middle" upper ls={0.18} maxW={W * 0.84}>
        {[c.dateLong, c.time, c.place].filter(Boolean).join(" · ")}
      </T>
      {(c.footer || c.kicker) && (
        <T x={W / 2} y={H - 1.8 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2 * u} fill={pal.ink} anchor="middle" maxW={W * 0.84}>
          {c.footer || c.kicker}
        </T>
      )}
      <Grain k={k} amount={0.6 + I * 0.4} />
    </g>
  );
}

/** Concept 2 — "Photo of the Day": the picture above the fold with an EXTRA stamp. */
export function NewsPortrait(k: Kit) {
  const { W, H, pal, c, f, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const top = H * 0.06 + 6 * u;
  const picY = top + 10 * u;
  const picH = H * (t > 1.6 ? 0.5 : t < 1.1 ? 0.42 : 0.47);
  const hd = headlineText(k);
  const hs = fs(hd.text, hd.font, W * 0.9, 13 * u);
  const red = pal.accent === pal.ink ? pal.pop : pal.accent;
  const sched = t > 1.5 ? scheduleLines(c, 4) : [];

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.paper} />
      <Masthead k={k} y={top} />
      <Picture k={k} box={{ x: W * 0.05, y: picY, w: W * 0.9, h: picH }} clipId={k.id("pic")} />
      <T x={W * 0.05} y={picY + picH + 3 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.2 * u} fill={pal.ink} maxW={W * 0.9}>
        {`${c.a} and ${c.b}, photographed ahead of ${c.assetKind === "thank-you" ? "the celebrations" : "the big day"}.`}
      </T>
      <T x={W / 2} y={picY + picH + 6 * u + hs * 0.85} font={hd.font} size={hs} fill={pal.ink} anchor="middle">
        {hd.text}
      </T>
      <T x={W / 2} y={picY + picH + 11 * u + hs * 0.85} font={{ family: "Old Standard TT", weight: 700 }} size={3 * u} fill={pal.ink} anchor="middle" upper ls={0.14} maxW={W * 0.9}>
        {[c.dateLong, c.time].filter(Boolean).join(" · ")}
      </T>
      <T x={W / 2} y={picY + picH + 15.5 * u + hs * 0.85} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={3 * u} fill={pal.ink} anchor="middle" maxW={W * 0.9}>
        {c.place}
      </T>
      {sched.length > 0 && (
        <g>
          {sched.map((s, i) => (
            <g key={i}>
              <T x={W * 0.05 + (i % 2) * W * 0.46} y={H * 0.82 + Math.floor(i / 2) * 8 * u} font={{ family: "Playfair Display", weight: 900 }} size={3.4 * u} fill={pal.ink} maxW={W * 0.42}>
                {s.name}
              </T>
              <T x={W * 0.05 + (i % 2) * W * 0.46} y={H * 0.82 + Math.floor(i / 2) * 8 * u + 3.4 * u} font={{ family: "Old Standard TT", weight: 700 }} size={2 * u} fill={pal.ink} upper maxW={W * 0.42}>
                {[s.when, s.where].filter(Boolean).join(" · ")}
              </T>
            </g>
          ))}
        </g>
      )}
      <g transform={`translate(${W * 0.82} ${picY + u * 4}) rotate(${12 + r.range(-4, 4)})`} opacity={0.92}>
        <path d={scallopPath(11 * u, 20)} fill={red} />
        <T x={0} y={u * 2} font={{ family: "Playfair Display", weight: 900 }} size={5.4 * u} fill={pal.paper} anchor="middle">
          EXTRA!
        </T>
      </g>
      {(c.footer || c.kicker) && (
        <T x={W / 2} y={H - 3 * u} font={{ family: f.body, weight: 400, italic: true }} size={2.2 * u} fill={pal.ink} anchor="middle" maxW={W * 0.86}>
          {c.footer || c.kicker}
        </T>
      )}
      <Grain k={k} amount={0.6 + I * 0.4} />
    </g>
  );
}

/** Concept 3 — "Classifieds": the paper cut up and pasted back together. */
export function NewsCollage(k: Kit) {
  const { W, H, pal, c, r, I } = k;
  const u = W / 100;
  const t = tall(k);
  const red = pal.accent === pal.ink ? pal.pop : pal.accent;
  const hd = headlineText(k);
  const clip = (b: Box, rot: number, children: ReactNode, key: string) => (
    <g key={key} transform={`rotate(${rot} ${b.x + b.w / 2} ${b.y + b.h / 2})`}>
      <path d={tornRect(b.x, b.y, b.w, b.h, r, u * 0.5)} fill={pal.ink} opacity={0.25} transform={`translate(${u * 0.8} ${u * 0.8})`} />
      <path d={tornRect(b.x, b.y, b.w, b.h, r, u * 0.5)} fill={pal.paper} />
      {children}
    </g>
  );
  const head = { x: W * 0.05, y: H * (t > 1.6 ? 0.1 : 0.07), w: W * 0.9, h: H * (t < 1.1 ? 0.22 : 0.17) };
  const pic = { x: W * 0.1, y: head.y + head.h + 4 * u, w: W * 0.5, h: H * (t < 1.1 ? 0.4 : 0.32) };
  const ad = { x: W * 0.55, y: pic.y + pic.h * 0.25, w: W * 0.4, h: Math.min(W * 0.42, H * 0.3) };
  const when = { x: W * 0.08, y: pic.y + pic.h + 5 * u, w: W * 0.6, h: H * 0.12 };
  const hs = fs(hd.text, hd.font, head.w * 0.9, head.h * 0.5);

  return (
    <g>
      <Defs k={k} />
      <rect width={W} height={H} fill={pal.ink} />
      <rect width={W} height={H} fill={`url(#${k.id("dots")})`} opacity={0.15} />
      {clip(
        head,
        -1.5 - I,
        <g>
          <T x={head.x + head.w / 2} y={head.y + head.h * 0.3} font={{ family: "UnifrakturMaguntia" }} size={head.h * 0.2} fill={pal.ink} anchor="middle">
            The Shaadi Times
          </T>
          <T x={head.x + head.w / 2} y={head.y + head.h * 0.42 + hs * 0.75} font={hd.font} size={hs} fill={pal.ink} anchor="middle">
            {hd.text}
          </T>
        </g>,
        "head",
      )}
      {clip(
        pic,
        2 + I * 2,
        <Picture k={k} box={{ x: pic.x + u * 2, y: pic.y + u * 2, w: pic.w - u * 4, h: pic.h - u * 4 }} clipId={k.id("pic")} />,
        "pic",
      )}
      {clip(
        ad,
        -4,
        <g>
          <rect x={ad.x + u * 2} y={ad.y + u * 2} width={ad.w - u * 4} height={ad.h - u * 4} fill="none" stroke={pal.ink} strokeWidth={u * 0.3} />
          <T x={ad.x + ad.w / 2} y={ad.y + 8 * u} font={{ family: "Old Standard TT", weight: 700 }} size={2.4 * u} fill={pal.ink} anchor="middle" upper ls={0.25}>
            {"Wanted"}
          </T>
          <T x={ad.x + ad.w / 2} y={ad.y + 15 * u} font={{ family: "Playfair Display", weight: 900 }} size={fs("You.", { family: "Playfair Display", weight: 900 }, ad.w * 0.8, 9 * u)} fill={pal.ink} anchor="middle">
            {"You."}
          </T>
          <T x={ad.x + ad.w / 2} y={ad.y + 20 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.4 * u} fill={pal.ink} anchor="middle" maxW={ad.w * 0.84}>
            {c.assetKind === "thank-you" ? "Found: the best people. Thank you." : "To dance, eat, and witness."}
          </T>
          <T x={ad.x + ad.w / 2} y={ad.y + 24.5 * u} font={{ family: "Old Standard TT", weight: 700 }} size={2.1 * u} fill={pal.ink} anchor="middle" upper ls={0.1} maxW={ad.w * 0.84}>
            {c.venue || c.city}
          </T>
          <ellipse cx={ad.x + ad.w / 2} cy={ad.y + 13 * u} rx={ad.w * 0.36} ry={6.5 * u} fill="none" stroke={red} strokeWidth={u * 0.7} transform={`rotate(-6 ${ad.x + ad.w / 2} ${ad.y + 13 * u})`} />
        </g>,
        "ad",
      )}
      {clip(
        when,
        -2,
        <g>
          <T x={when.x + u * 3} y={when.y + when.h * 0.45} font={{ family: "Playfair Display", weight: 900 }} size={fs(c.dateLong, { family: "Playfair Display", weight: 900 }, when.w * 0.9, 6 * u)} fill={pal.ink}>
            {c.dateLong}
          </T>
          <T x={when.x + u * 3} y={when.y + when.h * 0.75} font={{ family: "Old Standard TT", weight: 700 }} size={2.3 * u} fill={pal.ink} upper ls={0.12} maxW={when.w * 0.9}>
            {[c.day, c.time, c.city].filter(Boolean).join(" · ")}
          </T>
        </g>,
        "when",
      )}
      {c.native.show && c.native.title && (
        <g transform={`translate(${W * 0.8} ${when.y + when.h * 0.4}) rotate(8)`}>
          <rect x={-14 * u} y={-6 * u} width={28 * u} height={10 * u} fill={red} />
          <T x={0} y={u * 1.4} font={nativeSpec(k)} size={fs(c.native.title, nativeSpec(k), 24 * u, 6 * u)} fill={pal.paper} anchor="middle">
            {c.native.title}
          </T>
        </g>
      )}
      {(c.footer || c.tagline) && (
        <T x={W / 2} y={H - 4 * u} font={{ family: "Old Standard TT", weight: 400, italic: true }} size={2.6 * u} fill={pal.paper} anchor="middle" maxW={W * 0.86}>
          {c.footer || c.tagline}
        </T>
      )}
      <Grain k={k} amount={0.7} light />
    </g>
  );
}
