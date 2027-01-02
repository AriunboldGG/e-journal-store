/** Turns the two brand colours into every brand token, for each mode. */
import { contrast, ensureContrast, hexToRgb, hslToHex, mix, onColor, rgbToHsl, shiftLightness } from "./color.ts";
import type { Mode } from "./theme.ts";

/** The neutrals from app/globals.css that brand colours have to stand out from. */
export const NEUTRALS = {
  light: { bg: "#FFFFFF", surface: "#F7F8FB", surface2: "#EEF1F7" },
  dark: { bg: "#111214", surface: "#1A1C20", surface2: "#24262D" },
} as const;

/** CSS variable names, without the leading dashes. */
export const TOKEN_NAMES = [
  "primary",
  "primary-hover",
  "on-primary",
  "primary-text",
  "primary-text-hover",
  "accent",
  "on-accent",
  "ring",
  "paper-focus",
  "disabled-bg",
  "brand-deep",
  "on-brand",
  "on-brand-soft",
  "on-brand-muted",
  "primary-on-brand",
  "primary-on-brand-hover",
  "on-primary-on-brand",
  "accent-on-brand",
  "on-accent-on-brand",
  "device",
] as const;

export type Tokens = Record<(typeof TOKEN_NAMES)[number], string>;

/** A little further from the label colour, unless that would sink it into the page. */
function hoverShade(fill: string, label: string, page: string): string {
  const away = label === "#000000" ? 1 : -1;
  // Smaller steps when a full one would break a contrast rule.
  for (const by of [0.08, -0.08, 0.04, -0.04, 0.02, -0.02].map((step) => step * away)) {
    const shade = shiftLightness(fill, by);
    if (shade !== fill && contrast(shade, page) >= 3 && contrast(shade, label) >= 4.5) return shade;
  }
  return fill;
}

/** A deep shade of the brand for the large dark panel. */
function deepShade(primary: string): string {
  const { h, s } = rgbToHsl(hexToRgb(primary));
  return ensureContrast(hslToHex({ h, s: Math.min(s, 0.75), l: 0.22 }), ["#FFFFFF"], 9, "darker");
}

export function buildTokens(primaryInput: string, accentInput: string, mode: Mode): Tokens {
  const { bg, surface, surface2 } = NEUTRALS[mode];
  const toward = mode === "dark" ? "lighter" : "darker";

  const primary = ensureContrast(primaryInput, [bg], 3, toward);
  const onPrimary = onColor(primary);
  // Text also sits on the raised neutrals and on the 12% tint of the fill.
  const textGrounds = [bg, surface2, mix(surface, primary, 0.12)];
  const primaryText = ensureContrast(primaryInput, textGrounds, 4.5, toward);
  const ring = ensureContrast(primaryInput, [bg, surface2], 3, toward);
  const accent = ensureContrast(accentInput, [bg], 3, toward);

  const deep = deepShade(primaryInput);
  const primaryOnBrand = ensureContrast(primaryInput, [deep], 4.5, "lighter");
  const accentOnBrand = ensureContrast(accentInput, [deep], 3, "lighter");

  return {
    primary,
    "primary-hover": hoverShade(primary, onPrimary, bg),
    "on-primary": onPrimary,
    "primary-text": primaryText,
    "primary-text-hover": shiftLightness(primaryText, mode === "dark" ? 0.08 : -0.08),
    accent,
    "on-accent": onColor(accent),
    ring,
    "paper-focus": ring,
    "disabled-bg": mix(bg, primary, 0.35),
    "brand-deep": deep,
    "on-brand": mix(deep, "#FFFFFF", 0.94),
    "on-brand-soft": mix(deep, "#FFFFFF", 0.9),
    "on-brand-muted": mix(deep, "#FFFFFF", 0.78),
    "primary-on-brand": primaryOnBrand,
    "primary-on-brand-hover": shiftLightness(primaryOnBrand, 0.08),
    "on-primary-on-brand": onColor(primaryOnBrand),
    "accent-on-brand": accentOnBrand,
    "on-accent-on-brand": onColor(accentOnBrand),
    device: mix("#000000", deep, 0.3),
  };
}

/** For a logo with one colour: a clearly lighter or darker partner of the same hue. */
export function deriveAccent(primary: string): string {
  const { l } = rgbToHsl(hexToRgb(primary));
  return shiftLightness(primary, l > 0.55 ? -0.25 : 0.25);
}
