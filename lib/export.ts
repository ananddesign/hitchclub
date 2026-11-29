"use client";

/**
 * Poster export: the live SVG is cloned, the exact font files it uses are inlined
 * as data URLs (so Devanagari/Tamil/etc. glyphs survive), and the result is
 * rasterised on a canvas. What you see in the editor is what you download.
 */

let fontCss: Promise<{ family: string; block: string; url: string }[]> | null = null;
const fontData = new Map<string, Promise<string>>();

function loadFontIndex() {
  fontCss ??= fetch("/fonts/fonts.css")
    .then((r) => r.text())
    .then((css) =>
      [...css.matchAll(/@font-face\s*{[^}]+}/g)].map((m) => {
        const block = m[0];
        return {
          family: /font-family:\s*'([^']+)'/.exec(block)?.[1] ?? "",
          url: /url\(([^)]+)\)/.exec(block)?.[1] ?? "",
          block,
        };
      }),
    );
  return fontCss;
}

function toDataUrl(url: string) {
  let p = fontData.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => r.blob())
      .then(
        (b) =>
          new Promise<string>((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(fr.result as string);
            fr.onerror = rej;
            fr.readAsDataURL(b);
          }),
      );
    fontData.set(url, p);
  }
  return p;
}

async function embeddedFontCss(svg: SVGSVGElement) {
  const used = new Set<string>();
  svg.querySelectorAll("[font-family]").forEach((el) => {
    const f = el.getAttribute("font-family")?.replace(/['"]/g, "").trim();
    if (f) used.add(f);
  });
  const index = await loadFontIndex();
  const blocks = await Promise.all(
    index.filter((f) => used.has(f.family)).map(async (f) => f.block.replace(f.url, await toDataUrl(f.url))),
  );
  return blocks.join("\n");
}

export async function svgToBlob(svg: SVGSVGElement, opts: { width: number; height: number; type: "png" | "jpeg"; background?: string }) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(opts.width));
  clone.setAttribute("height", String(opts.height));
  clone.removeAttribute("class");
  clone.style.opacity = "1";
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = await embeddedFontCss(svg);
  clone.insertBefore(style, clone.firstChild);
  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("The poster could not be rasterised"));
      img.src = url;
    });
    // Give the browser a beat to apply embedded @font-face rules inside the SVG image.
    await new Promise((r) => setTimeout(r, 120));
    const canvas = document.createElement("canvas");
    canvas.width = opts.width;
    canvas.height = opts.height;
    const ctx = canvas.getContext("2d")!;
    if (opts.background) {
      ctx.fillStyle = opts.background;
      ctx.fillRect(0, 0, opts.width, opts.height);
    }
    ctx.drawImage(img, 0, 0, opts.width, opts.height);
    return await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("Export failed"))), opts.type === "png" ? "image/png" : "image/jpeg", 0.93),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "poster";
