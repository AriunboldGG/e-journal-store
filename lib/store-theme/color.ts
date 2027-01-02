/** Colour maths with no DOM or framework imports, so the app or a server can reuse it. */
export type Rgb = { r: number; g: number; b: number };
export type Hsl = { h: number; s: number; l: number };

const HEX = /^#[0-9a-f]{6}$/i;

export const isHex = (value: unknown): value is string => typeof value === "string" && HEX.test(value);

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const part = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return { h: h * 60, s: Math.min(1, s), l };
}

export function hslToHex({ h, s, l }: Hsl): string {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return rgbToHex({ r: channel(0), g: channel(8), b: channel(4) });
}

const linear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Black or white, whichever stands out more. */
export const onColor = (background: string) =>
  contrast(background, "#000000") >= contrast(background, "#FFFFFF") ? "#000000" : "#FFFFFF";

/** `amount` of `top` laid over `base`. */
export function mix(base: string, top: string, amount: number): string {
  const a = hexToRgb(base);
  const b = hexToRgb(top);
  const at = (x: number, y: number) => x + (y - x) * amount;
  return rgbToHex({ r: at(a.r, b.r), g: at(a.g, b.g), b: at(a.b, b.b) });
}

export function shiftLightness(hex: string, by: number): string {
  const hsl = rgbToHsl(hexToRgb(hex));
  return hslToHex({ ...hsl, l: Math.min(1, Math.max(0, hsl.l + by)) });
}

/**
 * The same hue and saturation, moved only as far in lightness as it takes to
 * reach `ratio` against every background.
 */
export function ensureContrast(hex: string, backgrounds: string[], ratio: number, direction: "lighter" | "darker"): string {
  const passes = (c: string) => backgrounds.every((bg) => contrast(c, bg) >= ratio);
  let current = hex.toUpperCase();
  const step = direction === "lighter" ? 0.01 : -0.01;
  for (let i = 1; i <= 100 && !passes(current); i++) current = shiftLightness(hex, step * i);
  return current;
}
