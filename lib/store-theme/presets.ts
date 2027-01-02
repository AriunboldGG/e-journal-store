import { DEFAULT_THEME } from "./theme.ts";

export type Preset = { id: string; name: string; primary: string; accent: string };

/** Add a line here to offer another ready-made pair. */
export const PRESETS: readonly Preset[] = [
  { id: "green", name: "Ногоон", primary: DEFAULT_THEME.primary, accent: DEFAULT_THEME.accent },
  { id: "blue", name: "Хөх", primary: "#2563EB", accent: "#0EA5E9" },
  { id: "pink", name: "Ягаан", primary: "#DB2777", accent: "#F9A8D4" },
  { id: "orange", name: "Улбар шар", primary: "#EA580C", accent: "#FBBF24" },
  { id: "violet", name: "Нил ягаан", primary: "#7C3AED", accent: "#C4B5FD" },
  { id: "slate", name: "Саарал хар", primary: "#334155", accent: "#94A3B8" },
];
