"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cx } from "@/lib/format";
import { THEME_COOKIE, THEME_EVENT, type Theme } from "@/lib/theme";

function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? "Цайвар горимд шилжих" : "Бараан горимд шилжих";
  return (
    <button
      type="button"
      onClick={() => {
        const apply = () => {
          document.documentElement.dataset.theme = next;
          document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
          window.dispatchEvent(new Event(THEME_EVENT));
        };
        // Cross-fade where the browser can, unless the person asked for less motion.
        if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          document.startViewTransition(apply);
        } else apply();
      }}
      aria-label={withLabel ? undefined : label}
      className={cx(withLabel ? "btn btn-secondary w-full" : "icon-btn", className)}
    >
      {/* Shows the mode you would switch to. */}
      {theme === "dark" ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
      {withLabel ? <span>{label}</span> : null}
    </button>
  );
}
