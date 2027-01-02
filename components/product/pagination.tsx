import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { filtersToQuery } from "@/lib/data/filters";
import type { ProductFilters } from "@/lib/data/types";
import { cx } from "@/lib/format";

export function Pagination({ filters, pageCount }: { filters: ProductFilters; pageCount: number }) {
  if (pageCount <= 1) return null;
  const page = Math.min(filters.page, pageCount);
  const href = (p: number) => `/products${filtersToQuery({ ...filters, page: p })}`;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  const item = "inline-flex size-11 items-center justify-center rounded-full border text-[0.9375rem] font-medium transition-colors";
  return (
    <nav aria-label="Хуудаслалт" className="mt-10 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} scroll={false} className={cx(item, "border-line hover:bg-surface-2")} aria-label="Өмнөх хуудас">
          <ChevronLeft size={18} aria-hidden />
        </Link>
      ) : null}
      {pages.map((p, i) => (
        <span key={p} className="contents">
          {i > 0 && p - pages[i - 1] > 1 ? <span className="px-1 text-muted">…</span> : null}
          <Link
            href={href(p)}
            scroll={false}
            aria-current={p === page ? "page" : undefined}
            aria-label={`${p}-р хуудас`}
            className={cx(
              item,
              "tnum",
              p === page ? "border-primary bg-primary text-on-primary" : "border-line hover:bg-surface-2",
            )}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < pageCount ? (
        <Link href={href(page + 1)} scroll={false} className={cx(item, "border-line hover:bg-surface-2")} aria-label="Дараагийн хуудас">
          <ChevronRight size={18} aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
