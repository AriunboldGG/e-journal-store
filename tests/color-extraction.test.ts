import assert from "node:assert/strict";
import { test } from "node:test";
import { extractColors, pickBrandColors } from "../lib/store-theme/extract.ts";
import { hexToRgb, rgbToHsl } from "../lib/store-theme/color.ts";

type Rgba = [number, number, number, number];
/** A fake logo: each colour fills the given number of pixels. */
const logo = (...areas: Array<[Rgba, number]>) => new Uint8ClampedArray(areas.flatMap(([c, n]) => Array.from({ length: n }, () => c).flat()));

const RED: Rgba = [220, 38, 38, 255];
const BLUE: Rgba = [37, 99, 235, 255];
const GREEN: Rgba = [22, 163, 74, 255];
const WHITE: Rgba = [255, 255, 255, 255];
const BLACK: Rgba = [0, 0, 0, 255];
const GREY: Rgba = [128, 128, 128, 255];
const CLEAR: Rgba = [255, 0, 0, 0];
const PALE_YELLOW: Rgba = [255, 246, 150, 255];

const hue = (hex: string) => rgbToHsl(hexToRgb(hex)).h;

test("many colours: ordered by area, distinct, white ignored", () => {
  const colors = extractColors(logo([WHITE, 500], [BLUE, 300], [RED, 200], [GREEN, 100]));
  assert.deepEqual(colors, ["#2563EB", "#DC2626", "#16A34A"]);
  assert.deepEqual(pickBrandColors(colors), { primary: "#2563EB", accent: "#DC2626" });
});

test("near shades count as one colour, and no more than five are offered", () => {
  assert.equal(extractColors(logo([BLUE, 100], [[40, 104, 230, 255], 100])).length, 1);
  const seven: Rgba[] = [RED, BLUE, GREEN, [234, 179, 8, 255], [147, 51, 234, 255], [236, 72, 153, 255], [6, 182, 212, 255]];
  assert.equal(extractColors(logo(...seven.map((c): [Rgba, number] => [c, 100]))).length, 5);
});

test("one colour: the accent is derived from it", () => {
  const colors = extractColors(logo([WHITE, 400], [RED, 100]));
  assert.deepEqual(colors, ["#DC2626"]);
  const picked = pickBrandColors(colors)!;
  assert.notEqual(picked.accent, picked.primary);
  assert.ok(Math.abs(hue(picked.accent) - hue(picked.primary)) < 4);
});

test("black, white and grey logo: nothing to offer", () => {
  assert.deepEqual(extractColors(logo([WHITE, 500], [BLACK, 300], [GREY, 200])), []);
  assert.equal(pickBrandColors([]), null);
});

test("transparent background is left out, even when it holds a colour", () => {
  assert.deepEqual(extractColors(logo([CLEAR, 900], [GREEN, 100])), ["#16A34A"]);
  assert.deepEqual(extractColors(logo([CLEAR, 100])), []);
});

test("very pale yellow logo is still found", () => {
  assert.deepEqual(extractColors(logo([WHITE, 600], [PALE_YELLOW, 400])), ["#FFF696"]);
});

test("a few stray coloured pixels are noise", () => {
  assert.deepEqual(extractColors(logo([BLACK, 2000], [RED, 3])), []);
});
