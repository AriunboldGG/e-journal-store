export type Theme = "dark" | "light";
export const THEME_COOKIE = "td-theme";
export const THEME_EVENT = "td-theme-change";

/**
 * Runs in <head> before first paint: reads the cookie and sets data-theme,
 * so a light-mode visitor never sees a dark flash. Dark is the default.
 */
export const themeScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/);document.documentElement.dataset.theme=m?m[1]:"dark";}catch(e){document.documentElement.dataset.theme="dark";}})();`;
