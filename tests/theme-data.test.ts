import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { logoFileError, MAX_LOGO_BYTES } from "../lib/store-theme/logo-rules.ts";
import { colorCss, PAINT_KEY, toPaint } from "../lib/store-theme/paint.ts";
import { LocalThemeSource, THEME_STORAGE_KEY } from "../lib/store-theme/source.ts";
import { DEFAULT_THEME, parseTheme, type StoreTheme } from "../lib/store-theme/theme.ts";
import { themeScript } from "../lib/theme.ts";

const good: StoreTheme = {
  version: 1,
  storeName: "Номин",
  logoUrl: null,
  source: "preset",
  presetId: "blue",
  primary: "#2563EB",
  accent: "#0EA5E9",
  defaultMode: "light",
};

test("a valid theme passes, with colours upper-cased", () => {
  assert.deepEqual(parseTheme({ ...good, primary: "#2563eb", extra: 1 }), good);
});

test("wrong or missing data gives the default theme", () => {
  const bad: unknown[] = [
    null,
    undefined,
    "x",
    [],
    {},
    { ...good, version: 2 },
    { ...good, storeName: "  " },
    { ...good, storeName: "a".repeat(41) },
    { ...good, primary: "red" },
    { ...good, primary: "#fff" },
    { ...good, accent: "#000000;}body{display:none}" },
    { ...good, defaultMode: "system" },
    { ...good, source: "api" },
    { ...good, logoUrl: "javascript:alert(1)" },
    { ...good, logoUrl: "data:image/svg+xml;base64,AAAA" },
    { ...good, logoUrl: "//evil.example/x.png" },
    { ...good, logoUrl: undefined },
  ];
  for (const input of bad) assert.deepEqual(parseTheme(input), DEFAULT_THEME, JSON.stringify(input));
});

const memory = () => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

test("local source: save, read, reset, broken data", async () => {
  const store = memory();
  const source = new LocalThemeSource(() => store);
  assert.deepEqual(await source.getTheme(), DEFAULT_THEME);
  assert.equal(await source.saveTheme(good), true);
  assert.deepEqual(await source.getTheme(), good);
  store.data.set(THEME_STORAGE_KEY, "{not json");
  assert.deepEqual(await source.getTheme(), DEFAULT_THEME);
  assert.equal(await source.resetTheme(), true);
  assert.equal(store.data.size, 0);
});

test("local source without storage never throws", async () => {
  const source = new LocalThemeSource(() => {
    throw new Error("blocked");
  });
  assert.deepEqual(await source.getTheme(), DEFAULT_THEME);
  assert.equal(await source.saveTheme(good), false);
  assert.equal(await source.resetTheme(), false);
});

test("the default theme overrides no colours", () => {
  assert.deepEqual(toPaint({ ...DEFAULT_THEME }), { mode: "dark", customBrand: false, colors: null });
});

test("upload rules", () => {
  assert.equal(logoFileError({ type: "image/png", size: 10 }), null);
  assert.match(logoFileError({ type: "image/svg+xml", size: 10 })!, /PNG/);
  assert.match(logoFileError({ type: "image/jpeg", size: MAX_LOGO_BYTES + 1 })!, /5 MB/);
});

/** Runs the <head> script against a stand-in document. */
function boot(paint: string | null, cookie = "") {
  const attrs: Record<string, string> = {};
  const styles: string[] = [];
  vm.runInNewContext(themeScript, {
    document: {
      cookie,
      documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) },
      createElement: () => ({ id: "", textContent: "" }),
      head: { appendChild: (s: { textContent: string }) => styles.push(s.textContent) },
    },
    localStorage: {
      getItem: (k: string) => {
        if (paint === "blocked") throw new Error("blocked");
        return k === PAINT_KEY ? paint : null;
      },
    },
  });
  return { attrs, css: styles.join("") };
}

test("head script paints the saved theme and honours the visitor's mode", () => {
  const paint = toPaint(good);
  const first = boot(JSON.stringify(paint));
  assert.deepEqual(first.attrs, { "data-brand": "custom", "data-theme": "light" });
  assert.equal(first.css, colorCss(paint.colors!));
  assert.equal(boot(JSON.stringify(paint), "td-theme=dark").attrs["data-theme"], "dark");
});

test("head script survives bad or unavailable storage and rejects non-colours", () => {
  for (const value of [null, "blocked", "{oops", "null", "5"]) {
    assert.deepEqual(boot(value), { attrs: { "data-theme": "dark" }, css: "" });
  }
  const paint = toPaint(good);
  paint.colors!.dark.primary = "#000000}body{display:none";
  assert.equal(boot(JSON.stringify(paint)).css, "");
});
