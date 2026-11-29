// The simple flow: three fixed poster templates modelled on the couple's own
// references. Layout (title, kicker, labels, image box) is fixed in code; the AI
// only produces a transparent cut-out of the subjects that slots into the image box.

export type CultTemplateId = "golden-era" | "pyaar" | "stri" | "celestial" | "polaroid" | "couture";

/**
 * How a template gets its imagery:
 *  - "cult":  the couple is the hero; real photo cut-out (or an AI fictional couple) + optional AI flowers
 *  - "frame": no people; the AI paints an ornamental frame around a typeset centre
 *  - "photo": the couple's photo is the picture itself (or an AI fictional photo if none is given)
 */
export type TemplateKind = "cult" | "frame" | "photo";

export interface CultData {
  p1: string;
  p2: string;
  date: string; // yyyy-mm-dd
  place: string; // "Venue, City"
  tagline: string;
  title: string; // optional override for the big title (any language)
  template: CultTemplateId;
  photo: string | null; // photo of the couple (downscaled data URL)
  /** The people cut out of `photo` in the browser — real pixels, real faces. */
  photoCut: string | null;
  /** AI-drawn fictional couple, used only when no photo is given. */
  cutouts: Partial<Record<CultTemplateId, { image: string; model: string; at: number }>>;
  /** AI-drawn decoration (flowers only, no people), used around the couple's real photo. */
  decor: Partial<Record<CultTemplateId, { image: string; model: string; at: number }>>;
}

export interface CultTemplate {
  id: CultTemplateId;
  section: "cult" | "classic";
  kind: TemplateKind;
  /** Canvas size in SVG units; export is 2x. */
  size: { w: number; h: number };
  name: string;
  inspiredBy: string;
  blurb: string;
  defaultTagline: string;
  /** What the image model paints when there is no photo: subjects + flowers, transparent background, no text. */
  art: string;
  /** What it paints around a real photo: decoration only, never people. Empty = none needed. */
  decor: string;
  /** Decoration may include birds/animals (classic frames do; cult templates don't). */
  decorAnimals?: boolean;
}

export const CULT_TEMPLATES: CultTemplate[] = [
  {
    id: "golden-era",
    section: "cult",
    kind: "cult",
    size: { w: 900, h: 1200 },
    name: "Golden Era",
    inspiredBy: "Cobalt magazine cover",
    blurb: "Cobalt field, ultra-tall title, black-and-white portrait over the letters, one pink lotus.",
    defaultTagline: "The Wedding Of A Golden Era",
    art: "A black-and-white vintage Indian cinema studio portrait photograph in the style of a 1950s–60s film-magazine glamour still: high contrast, soft key light, fine film grain. Waist-up, placed slightly right of centre, poised and graceful expressions, elegant traditional Indian clothing with fine jewellery rendered in monochrome. On the left side at shoulder height add one photographic cut-out collage element: a large pink lotus flower with a pale blue lotus partly behind it — these flowers are the ONLY colour in the image.",
    decor:
      "A photographic collage cut-out of one large open pink lotus flower with a pale blue lotus flower partly behind it, slightly overlapping, with soft natural petals and fine detail, like a flower cut from a vintage botanical photograph. Centred, filling most of the frame.",
  },
  {
    id: "pyaar",
    section: "cult",
    kind: "cult",
    size: { w: 900, h: 1200 },
    name: "Pyaar",
    inspiredBy: "Vintage film poster",
    blurb: "Mustard paper, giant red title, folk flowers everywhere, a sepia film-still couple.",
    defaultTagline: "Love, now showing",
    art: "A sepia black-and-white 1950s Indian film still: the couple as the stars of a romantic comedy, in a playful theatrical pose — one leans on the other's shoulder from behind with a teasing smile, the other looks to camera with a charming surprised expression and an expressive hand gesture. Retro 1950s clothing. Slightly faded, warm-toned monochrome with fine grain, like an old lithograph photograph.",
    decor: "",
  },
  {
    id: "stri",
    section: "cult",
    kind: "cult",
    size: { w: 900, h: 1200 },
    name: "Stri",
    inspiredBy: "Floral editorial cover",
    blurb: "Deep red, mustard slab title, the couple in red framed by an arch of real flowers.",
    defaultTagline: "A celebration of eternal love",
    art: "A colour editorial fashion photograph: the couple in deep red traditional Indian clothing with gold jewellery, calm and intense expressions, posed close together. Behind and around their heads and shoulders rises a dense arch of real photographic flowers — pink and red roses, peonies, white jasmine, cream blossoms, some blue flowers and dark green leaves — like a hand-made collage. Rich, warm, film-like colour.",
    decor:
      "A dense semicircular arch of real photographic flowers — pink and red roses, peonies, white jasmine, cream blossoms, a few blue flowers and dark green leaves — shaped like a rainbow arch or halo, about as wide as the frame, with the area inside and below the arch completely EMPTY (two people will stand there later). Hand-made collage feel, rich warm film-like colour.",
  },
  // ---- Classic invites ----
  {
    id: "celestial",
    section: "classic",
    kind: "frame",
    size: { w: 900, h: 1100 },
    name: "Celestial Garden",
    inspiredBy: "Art-deco gold-foil invite",
    blurb: "Olive paper, gold clouds and sunbursts, purple petals and swallows around fine serif type.",
    defaultTagline: "invite you to celebrate their wedding",
    art: "",
    decor:
      "Ornamental border artwork for luxury wedding stationery, art-deco meets East-Asian motifs, in gold foil and illustration: swirling golden cloud scrolls; gold sunburst fan medallions in the top-left and top-right corners and one large half sunburst rising from the bottom centre; large soft purple ginkgo / fan-shaped petals clustered at all four corners; two golden swallows flying inward at mid height, one on each side; small golden eight-pointed compass stars near the top centre and lower right; narrow strips of green geometric lattice tile pattern running down the left and right edges. Every ornament hugs the edges and corners. The whole centre (the middle 60% of the width, from 22% to 78% of the height) is completely EMPTY. Gold foil with fine glitter texture, elegant flat illustration with subtle shading.",
    decorAnimals: true,
  },
  {
    id: "polaroid",
    section: "classic",
    kind: "photo",
    size: { w: 900, h: 1500 },
    name: "Save the Date",
    inspiredBy: "Vintage photo card",
    blurb: "Your photo on a cream card, sticker outline, handwritten names and a classic save-the-date.",
    defaultTagline: "",
    art: "A candid vintage 1990s family-album film photograph taken indoors in an Indian home: two people in traditional Indian wedding outfits standing side by side holding hands, full body from head to feet, both smiling joyfully at the camera, soft on-camera flash, warm faded film colours, slight grain. A plain wall behind them, a patterned rug on the floor, some furniture at the edges. The people stand in the centre with space above their heads.",
    decor: "",
  },
  {
    id: "couture",
    section: "classic",
    kind: "frame",
    size: { w: 900, h: 1600 },
    name: "Embroidered Couture",
    inspiredBy: "Embroidered fashion invite",
    blurb: "Burgundy damask, a cream panel, 3D-embroidered flowers, butterflies and a baraat horse, gold type.",
    defaultTagline: "The Wedding Of",
    art: "",
    decor:
      "Hyper-detailed 3D thread-embroidery artwork, like couture fashion-house embroidery photographed in macro: large embroidered daffodil-like flowers in pink, deep burgundy and pearly white satin stitch clustered at the four corners and partly overlapping inward; small red and white embroidered wildflowers with green stems along the sides; two embroidered pink-and-burgundy butterflies, one upper left and one middle right; an embroidered rose-brown horse with a dark mane (a wedding baraat horse) walking, placed in the lower centre. Raised stitching with visible threads and sheen. The upper centre and middle centre are completely EMPTY.",
    decorAnimals: true,
  },
];

export const cultTemplate = (id: CultTemplateId) => CULT_TEMPLATES.find((t) => t.id === id) ?? CULT_TEMPLATES[0];

/** Final prompt for the cut-out. The template layout itself is never left to the model. */
export function cutoutPrompt(id: CultTemplateId, hasPhoto: boolean) {
  const t = cultTemplate(id);
  return [
    t.art,
    hasPhoto
      ? "The people are the couple in the supplied photo: keep their faces, likeness, skin tone and hair recognisable; only restyle lighting, clothing and photographic treatment."
      : "The people are a fictional couple (two people), not recognisable real individuals.",
    "Output an ISOLATED CUT-OUT on a fully transparent background: no backdrop, no floor, no shadow, no vignette, no frame.",
    "The subjects fill the frame width; their heads sit near the top with a small margin; they are cropped straight by the bottom edge of the image at waist or chest height.",
    "Absolutely no text, letters, numbers, logos, watermarks or typography anywhere.",
    "Realistic anatomy and natural hands.",
  ].join("\n");
}

/** Decoration-only prompt for use around the couple's real photo. No people, so no faces to change. */
export function decorPrompt(id: CultTemplateId) {
  const t = cultTemplate(id);
  return [
    t.decor,
    t.decorAnimals ? "No people, no faces, no hands." : "No people, no faces, no hands, no animals.",
    "Output an ISOLATED CUT-OUT on a fully transparent background: no backdrop, no shadow, no frame.",
    "Absolutely no text, letters, numbers, logos, watermarks or typography anywhere.",
  ].join("\n");
}

/** An opaque, whole photograph (for the photo-card template when no photo is given). */
export function scenePrompt(id: CultTemplateId) {
  return [
    cultTemplate(id).art,
    "The people are a fictional couple, not recognisable real individuals.",
    "Realistic anatomy and natural hands. A real photograph, not an illustration.",
    "Absolutely no text, letters, numbers, logos, watermarks, borders or frames.",
  ].join("\n");
}

export function emptyCultData(): CultData {
  return { p1: "", p2: "", date: "", place: "", tagline: "", title: "", template: "golden-era", photo: null, photoCut: null, cutouts: {}, decor: {} };
}

/* ---------- tiny persistence (IndexedDB, one record) ---------- */

const DB = "shaadi-cult";

function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function loadCult(): Promise<CultData | null> {
  const d = await db();
  return new Promise((res) => {
    const g = d.transaction("kv").objectStore("kv").get("current");
    g.onsuccess = () => res((g.result as CultData) ?? null);
    g.onerror = () => res(null);
  });
}

export async function saveCult(data: CultData) {
  const d = await db();
  return new Promise<void>((res, rej) => {
    const t = d.transaction("kv", "readwrite");
    t.objectStore("kv").put(data, "current");
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
  });
}
