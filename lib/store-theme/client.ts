"use client";

/** The theme in use on this page: loads it once, applies it, and tells React. */
import { useSyncExternalStore } from "react";
import { readModeCookie, THEME_EVENT } from "../theme.ts";
import { colorCss, PAINT_KEY, STYLE_ID, toPaint } from "./paint.ts";
import { themeSource } from "./source.ts";
import { DEFAULT_THEME, parseTheme, type StoreTheme } from "./theme.ts";

type State = { theme: StoreTheme; ready: boolean };

const SERVER: State = { theme: DEFAULT_THEME, ready: false };
let state = SERVER;
let started = false;
const listeners = new Set<() => void>();

function apply(theme: StoreTheme) {
  const paint = toPaint(theme);
  const root = document.documentElement;

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.head.append(style);
  }
  style.textContent = paint.colors ? colorCss(paint.colors) : "";

  // The visitor's own light or dark choice wins over the store's default.
  const mode = readModeCookie(document.cookie) ?? paint.mode;
  if (root.dataset.theme !== mode) {
    root.dataset.theme = mode;
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  try {
    window.localStorage.setItem(PAINT_KEY, JSON.stringify(paint));
  } catch {
    // Without storage the next visit starts with the default colours.
  }

  state = { theme, ready: true };
  listeners.forEach((l) => l());
}

async function load() {
  try {
    apply(await themeSource.getTheme());
  } catch {
    apply({ ...DEFAULT_THEME });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void load();
    themeSource.subscribe?.(() => void load());
  }
  return () => listeners.delete(listener);
}

export function useStoreTheme(): State {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}

/** Applies at once; resolves to false if the source could not keep it. */
export async function saveStoreTheme(theme: StoreTheme): Promise<boolean> {
  const clean = parseTheme(theme);
  const kept = await themeSource.saveTheme(clean).catch(() => false);
  apply(clean);
  return kept;
}

export async function resetStoreTheme(): Promise<boolean> {
  const done = await themeSource.resetTheme().catch(() => false);
  apply({ ...DEFAULT_THEME });
  return done;
}
