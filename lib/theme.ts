import { PAINT_KEY, STYLE_ID } from "./store-theme/paint.ts";
import { TOKEN_NAMES } from "./store-theme/palette.ts";

export type Theme = "dark" | "light";
export const THEME_COOKIE = "td-theme";
export const THEME_EVENT = "td-theme-change";

export const readModeCookie = (cookie: string): Theme | null =>
  (cookie.match(new RegExp(`(?:^|; )${THEME_COOKIE}=(light|dark)`))?.[1] as Theme | undefined) ?? null;

/**
 * Runs in <head> before first paint, so neither the wrong mode nor the default
 * green flashes.
 * - Mode: the visitor's cookie, else the store's default, else dark.
 * - Colours: the cached tokens, each checked to be #RRGGBB before it becomes CSS.
 */
export const themeScript = `(function(){var d=document.documentElement,mode=null;
try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/);if(m)mode=m[1];}catch(e){}
try{var p=JSON.parse(localStorage.getItem("${PAINT_KEY}"));if(p){
if(!mode&&(p.mode==="light"||p.mode==="dark"))mode=p.mode;
if(p.customBrand===true)d.setAttribute("data-brand","custom");
if(p.colors){var names=${JSON.stringify(TOKEN_NAMES)},css="";
["light","dark"].forEach(function(k){var t=p.colors[k],rule=[];names.forEach(function(n){var v=t[n];if(!/^#[0-9a-fA-F]{6}$/.test(v))throw 0;rule.push("--"+n+":"+v);});css+='html[data-theme="'+k+'"]{'+rule.join(";")+"}";});
var s=document.createElement("style");s.id="${STYLE_ID}";s.textContent=css;document.head.appendChild(s);}}}catch(e){}
d.setAttribute("data-theme",mode||"dark");})();`;
