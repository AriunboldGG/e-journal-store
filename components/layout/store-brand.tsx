"use client";

import { useStoreTheme } from "@/lib/store-theme/client";
import { cx } from "@/lib/format";

/** The store's logo and name. Without a logo the name stands alone. */
export function StoreBrand({ logoClassName, nameClassName = "truncate" }: { logoClassName: string; nameClassName?: string }) {
  const { theme, ready } = useStoreTheme();
  const words = theme.storeName.split(/\s+/);
  const last = words.length > 1 ? words.pop() : null;
  return (
    <span data-brand-slot data-ready={ready || undefined} className="flex min-w-0 items-center gap-[inherit]">
      {theme.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- a data URL or any host; nothing to optimize
        <img src={theme.logoUrl} alt={theme.storeName} className={cx("w-auto shrink-0 object-contain", logoClassName)} />
      ) : null}
      <span className={nameClassName}>
        {words.join(" ")}
        {last ? (
          <>
            {" "}
            <span className="text-primary-text">{last}</span>
          </>
        ) : null}
      </span>
    </span>
  );
}
