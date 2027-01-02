/**
 * Where the store theme is kept. To connect the backend, write an
 * ApiThemeSource that implements ThemeSource and change the one line at the
 * bottom of this file. Nothing else reads or writes the theme.
 */
import { DEFAULT_THEME, parseTheme, type StoreTheme } from "./theme.ts";

export interface ThemeSource {
  /** Resolves to a valid theme; the default when there is none or it is broken. */
  getTheme(): Promise<StoreTheme>;
  /** Resolves to false when the theme could not be kept. */
  saveTheme(theme: StoreTheme): Promise<boolean>;
  resetTheme(): Promise<boolean>;
  /** Optional: call `onChange` when the theme changes somewhere else. */
  subscribe?(onChange: () => void): () => void;
}

export const THEME_STORAGE_KEY = "td-store-theme-v1";

type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export class LocalThemeSource implements ThemeSource {
  private readonly storage: () => KeyValueStore;

  constructor(storage: () => KeyValueStore = () => window.localStorage) {
    this.storage = storage;
  }

  async getTheme() {
    try {
      const raw = this.storage().getItem(THEME_STORAGE_KEY);
      return raw ? parseTheme(JSON.parse(raw)) : { ...DEFAULT_THEME };
    } catch {
      return { ...DEFAULT_THEME };
    }
  }

  async saveTheme(theme: StoreTheme) {
    try {
      this.storage().setItem(THEME_STORAGE_KEY, JSON.stringify(parseTheme(theme)));
      return true;
    } catch {
      return false;
    }
  }

  async resetTheme() {
    try {
      this.storage().removeItem(THEME_STORAGE_KEY);
      return true;
    } catch {
      return false;
    }
  }

  subscribe(onChange: () => void) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === THEME_STORAGE_KEY) onChange();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }
}

export const themeSource: ThemeSource = new LocalThemeSource();
