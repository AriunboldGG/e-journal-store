/**
 * Finds the brand colours in a logo. Input is an RGBA pixel array (four numbers
 * per pixel), output is hex colours, strongest first. No DOM or framework
 * imports, so the mobile app or a backend can run the same code.
 */
import { rgbToHex, type Rgb } from "./color.ts";
import { deriveAccent } from "./palette.ts";

type Lab = [number, number, number];
type Group = Rgb & { count: number; saturation: number; lab: Lab };

/** OKLab, where equal distances look about equally different. */
function toLab({ r, g, b }: Rgb): Lab {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [x, y, z] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z);
  const m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z);
  const s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const distance = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** White, black and grey are not brand colours. */
function isColourful(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  return max >= 50 && chroma >= 40 && chroma / max >= 0.22;
}

/** Near shades are one colour. */
const SAME_GROUP = 0.08;
/** Suggestions must look clearly different from each other. */
const DISTINCT = 0.13;

export function extractColors(pixels: ArrayLike<number>, limit = 5): string[] {
  // 1. Count colourful, opaque pixels in coarse buckets.
  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>();
  let opaque = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] < 200) continue;
    opaque++;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    if (!isColourful(r, g, b)) continue;
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.count++;
    } else buckets.set(key, { r, g, b, count: 1 });
  }

  // 2. Join near shades, biggest first, so the main shade names the group.
  const groups: Group[] = [];
  let colourful = 0;
  for (const bucket of [...buckets.values()].sort((a, b) => b.count - a.count)) {
    const colour = { r: bucket.r / bucket.count, g: bucket.g / bucket.count, b: bucket.b / bucket.count };
    const lab = toLab(colour);
    colourful += bucket.count;
    const near = groups.find((g) => distance(g.lab, lab) < SAME_GROUP);
    if (near) near.count += bucket.count;
    else {
      const max = Math.max(colour.r, colour.g, colour.b);
      const saturation = (max - Math.min(colour.r, colour.g, colour.b)) / max;
      groups.push({ ...colour, count: bucket.count, saturation, lab });
    }
  }
  // A few stray pixels (compression noise) are not a colour of the logo.
  if (colourful < opaque * 0.005) return [];

  // 3. Rank by area and saturation, then keep only clearly different ones.
  const score = (g: Group) => g.count * (0.4 + g.saturation);
  const picked: Group[] = [];
  for (const group of groups.sort((a, b) => score(b) - score(a))) {
    if (group.count < colourful * 0.03) continue;
    if (picked.every((p) => distance(p.lab, group.lab) >= DISTINCT)) picked.push(group);
    if (picked.length === limit) break;
  }
  return picked.map(rgbToHex);
}

/** The first colour is the primary, the next different one the accent. */
export function pickBrandColors(colors: string[]): { primary: string; accent: string } | null {
  if (colors.length === 0) return null;
  return { primary: colors[0], accent: colors[1] ?? deriveAccent(colors[0]) };
}
