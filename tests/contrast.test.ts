import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, ensureContrast, hexToRgb, mix, onColor, rgbToHsl } from "../lib/store-theme/color.ts";
import { buildTokens, NEUTRALS } from "../lib/store-theme/palette.ts";
import { PRESETS } from "../lib/store-theme/presets.ts";

test("WCAG ratios and the black-or-white label", () => {
  assert.equal(Math.round(contrast("#000000", "#FFFFFF")), 21);
  assert.equal(contrast("#777777", "#777777"), 1);
  assert.equal(onColor("#FFF696"), "#000000");
  assert.equal(onColor("#334155"), "#FFFFFF");
});

test("adjusting lightness keeps the hue and leaves passing colours alone", () => {
  const darker = ensureContrast("#FFF696", ["#FFFFFF"], 4.5, "darker");
  assert.ok(contrast(darker, "#FFFFFF") >= 4.5);
  assert.ok(Math.abs(rgbToHsl(hexToRgb(darker)).h - rgbToHsl(hexToRgb("#FFF696")).h) < 3);
  assert.equal(ensureContrast("#2563EB", ["#FFFFFF"], 4.5, "darker"), "#2563EB");
});

const extremes = [
  ["#FFF696", "#FFFFFF"],
  ["#000000", "#000000"],
  ["#FFFFFF", "#FFFFFF"],
  ["#FF0000", "#0000FF"],
  ["#808080", "#111214"],
];

test("every preset and extreme colour meets the contrast rules in both modes", () => {
  for (const [primary, accent] of [...PRESETS.map((p) => [p.primary, p.accent]), ...extremes]) {
    for (const mode of ["light", "dark"] as const) {
      const t = buildTokens(primary, accent, mode);
      const { bg, surface, surface2 } = NEUTRALS[mode];
      const check = (fg: string, ground: string, min: number, what: string) =>
        assert.ok(contrast(fg, ground) >= min, `${primary}/${accent} ${mode} ${what}: ${contrast(fg, ground).toFixed(2)} < ${min}`);

      check(t.primary, bg, 3, "button");
      check(t["primary-hover"], bg, 3, "button hover");
      check(t.ring, bg, 3, "ring");
      check(t.ring, surface2, 3, "ring on raised");
      check(t.accent, bg, 3, "accent");
      check(t["on-primary"], t.primary, 4.5, "button label");
      check(t["on-primary"], t["primary-hover"], 4.5, "hover label");
      check(t["on-accent"], t.accent, 4.5, "accent label");
      for (const ground of [bg, surface, surface2, mix(surface, t.primary, 0.12)]) {
        check(t["primary-text"], ground, 4.5, "brand text");
        check(t["primary-text-hover"], ground, 4.5, "brand text hover");
      }
      check(t["on-brand"], t["brand-deep"], 4.5, "panel text");
      check(t["on-brand-muted"], t["brand-deep"], 4.5, "panel muted");
      check(t["primary-on-brand"], t["brand-deep"], 4.5, "panel brand text");
      check(t["accent-on-brand"], t["brand-deep"], 3, "panel accent");
    }
  }
});
