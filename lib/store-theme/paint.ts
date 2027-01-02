/**
 * What the <head> script needs to colour the page before the first paint:
 * ready-made tokens, cached in this browser whatever the theme source is.
 */
import { buildTokens, TOKEN_NAMES, type Tokens } from "./palette.ts";
import { hasDefaultBrand, hasDefaultColors, type Mode, type StoreTheme } from "./theme.ts";

export const PAINT_KEY = "td-store-paint-v1";
export const STYLE_ID = "td-store-colors";

export type Paint = {
  mode: Mode;
  customBrand: boolean;
  colors: Record<Mode, Tokens> | null;
};

export function toPaint(theme: StoreTheme): Paint {
  return {
    mode: theme.defaultMode,
    customBrand: !hasDefaultBrand(theme),
    colors: hasDefaultColors(theme)
      ? null
      : {
          light: buildTokens(theme.primary, theme.accent, "light"),
          dark: buildTokens(theme.primary, theme.accent, "dark"),
        },
  };
}

/** `tokens` come from buildTokens, so every value is a hex colour. */
export const tokenStyle = (tokens: Tokens): Record<string, string> =>
  Object.fromEntries(TOKEN_NAMES.map((name) => [`--${name}`, tokens[name]]));

export function colorCss(colors: Record<Mode, Tokens>): string {
  return (["light", "dark"] as const)
    .map((mode) => `html[data-theme="${mode}"]{${TOKEN_NAMES.map((n) => `--${n}:${colors[mode][n]}`).join(";")}}`)
    .join("");
}
