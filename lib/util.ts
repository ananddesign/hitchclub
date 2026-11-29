export const uid = (prefix = "") =>
  prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

/** Deterministic PRNG (mulberry32) so a concept's seed always redraws identically. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min: number, max: number) => min + next() * (max - min),
    int: (min: number, max: number) => Math.floor(min + next() * (max - min + 1)),
    pick: <T,>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)],
    chance: (p: number) => next() < p,
  };
}

export const newSeed = () => Math.floor(Math.random() * 1e9);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parse(d: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || "");
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function fmtDate(d: string, style: "long" | "short" | "dots" | "day" | "month-year" | "numeric" = "long") {
  const dt = parse(d);
  if (!dt) return d || "";
  const day = dt.getDate();
  const mon = MONTHS[dt.getMonth()];
  const y = dt.getFullYear();
  switch (style) {
    case "short":
      return `${day} ${mon.slice(0, 3)} ${y}`;
    case "dots":
      return `${String(day).padStart(2, "0")}.${String(dt.getMonth() + 1).padStart(2, "0")}.${String(y).slice(2)}`;
    case "numeric":
      return `${String(day).padStart(2, "0")}·${String(dt.getMonth() + 1).padStart(2, "0")}·${y}`;
    case "day":
      return DAYS[dt.getDay()];
    case "month-year":
      return `${mon} ${y}`;
    default:
      return `${day} ${mon} ${y}`;
  }
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}
