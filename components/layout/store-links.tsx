import { site } from "@/lib/site";
import { cx } from "@/lib/format";

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="currentColor">
      <path d="M16.36 12.7c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.65-.39 6.57 1.1 8.72.73 1.05 1.6 2.23 2.73 2.19 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.29-.88-2.3-3.47ZM14.18 6.25c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.55 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.49 2.57-1.23Z" />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="currentColor">
      <path d="M4.2 2.6c-.25.26-.4.66-.4 1.18v16.44c0 .52.15.92.4 1.18l.07.06 9.2-9.2v-.22l-9.2-9.2-.07.06Zm12.35 12.73-3.08-3.07v-.22l3.08-3.07.07.04 3.64 2.07c1.04.59 1.04 1.55 0 2.15l-3.64 2.06-.07.04Zm-.07.04-3.14-3.14-9.28 9.28c.34.36.91.4 1.55.04l10.87-6.18Zm0-6.74L5.61 2.45c-.64-.36-1.21-.32-1.55.04l9.28 9.28 3.14-3.14Z" />
    </svg>
  );
}

export function StoreLinks({ className, tone = "dark" }: { className?: string; tone?: "dark" | "paper" }) {
  const base = cx(
    "inline-flex min-h-12 items-center gap-2.5 rounded-full border px-4 font-medium transition-colors",
    tone === "paper"
      ? "border-paper-line bg-paper text-paper-ink hover:bg-paper-2"
      : "border-line-strong bg-surface text-text hover:bg-surface-2",
  );
  return (
    <div className={cx("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap gap-3">
        <a href={site.appStore} target="_blank" rel="noopener noreferrer" className={base}>
          <AppleGlyph />
          App Store
        </a>
        <a href={site.googlePlay} target="_blank" rel="noopener noreferrer" className={base}>
          <PlayGlyph />
          Google Play
        </a>
      </div>
      <p className={cx("text-sm", tone === "paper" ? "text-paper-muted" : "text-muted")}>
        Huawei AppGallery-аас мөн татаж авах боломжтой.
      </p>
    </div>
  );
}
