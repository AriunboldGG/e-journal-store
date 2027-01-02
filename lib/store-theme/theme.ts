/** The store's brand as data. No DOM or framework imports. */
import store from "../data/store.json" with { type: "json" };
import { isHex } from "./color.ts";

export type Mode = "light" | "dark";

export type StoreTheme = {
  version: 1;
  storeName: string;
  logoUrl: string | null;
  source: "logo" | "preset";
  presetId: string | null;
  /** #RRGGBB */
  primary: string;
  /** #RRGGBB */
  accent: string;
  defaultMode: Mode;
};

export const MAX_NAME_LENGTH = 40;
/** A 512px logo as a data URL stays well under this. */
export const MAX_LOGO_URL_LENGTH = 2_000_000;

/** The synced store name in the site's own green look. */
export const DEFAULT_THEME: Readonly<StoreTheme> = Object.freeze({
  version: 1,
  storeName: store.name,
  // The app has no store logo yet, so the name stands alone.
  logoUrl: null,
  source: "preset",
  presetId: "green",
  primary: "#8BE04E",
  accent: "#0B5132",
  defaultMode: "dark",
});

/** A data image, an https address, or a file on this site. Nothing else reaches <img src>. */
export function isSafeLogoUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > MAX_LOGO_URL_LENGTH) return false;
  return (
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ||
    /^https:\/\/[^\s"'<>\\]+$/.test(value) ||
    /^\/(?!\/)[A-Za-z0-9_\-./]+$/.test(value)
  );
}

/** Anything wrong or missing gives the default theme; this never throws. */
export function parseTheme(input: unknown): StoreTheme {
  try {
    if (typeof input !== "object" || input === null) return { ...DEFAULT_THEME };
    const t = input as Record<string, unknown>;
    const name = typeof t.storeName === "string" ? t.storeName.trim() : "";
    const ok =
      t.version === 1 &&
      name.length > 0 &&
      name.length <= MAX_NAME_LENGTH &&
      (t.logoUrl === null || isSafeLogoUrl(t.logoUrl)) &&
      (t.source === "logo" || t.source === "preset") &&
      (t.presetId === null || (typeof t.presetId === "string" && /^[a-z0-9-]{1,40}$/.test(t.presetId))) &&
      isHex(t.primary) &&
      isHex(t.accent) &&
      (t.defaultMode === "light" || t.defaultMode === "dark");
    if (!ok) return { ...DEFAULT_THEME };
    return {
      version: 1,
      storeName: name,
      logoUrl: t.logoUrl as string | null,
      source: t.source as StoreTheme["source"],
      presetId: t.presetId as string | null,
      primary: (t.primary as string).toUpperCase(),
      accent: (t.accent as string).toUpperCase(),
      defaultMode: t.defaultMode as Mode,
    };
  } catch {
    return { ...DEFAULT_THEME };
  }
}

/** With the default colours the hand-tuned values in globals.css are used as they are. */
export const hasDefaultColors = (t: StoreTheme) =>
  t.primary.toUpperCase() === DEFAULT_THEME.primary && t.accent.toUpperCase() === DEFAULT_THEME.accent;

export const hasDefaultBrand = (t: StoreTheme) =>
  t.storeName === DEFAULT_THEME.storeName && t.logoUrl === DEFAULT_THEME.logoUrl;
