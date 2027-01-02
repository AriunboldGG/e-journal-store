"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ScrollRow } from "./scroll-row";

export type CategoryPill = { id: string; name: string; href: string; count: number };

/** Category pills in one sideways row. */
export function CategoryRow({ id, title, items }: { id: string; title: ReactNode; items: CategoryPill[] }) {
  return (
    <ScrollRow id={id} title={title} className="pills">
      {items.map((c) => (
        <li key={c.id}>
          <Pill {...c} />
        </li>
      ))}
    </ScrollRow>
  );
}

// Categories have only a name (the admin app stores no image), so each is a slim
// pill; green spreads from the arrow on hover.
function Pill({ name, href, count }: CategoryPill) {
  return (
    <Link
      href={href}
      className="panel group relative isolate flex h-20 items-center gap-6 overflow-hidden !rounded-full pl-7 pr-3 transition-[border-color,color,translate] duration-500 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-brand-deep hover:text-on-brand focus-visible:border-brand-deep focus-visible:text-on-brand"
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-brand-deep transition-[clip-path] duration-500 ease-[var(--ease-out)] [clip-path:circle(0%_at_calc(100%-2.5rem)_50%)] group-hover:[clip-path:circle(150%_at_calc(100%-2.5rem)_50%)] group-focus-visible:[clip-path:circle(150%_at_calc(100%-2.5rem)_50%)]"
      />
      <span className="block">
        <span className="block max-w-[15rem] truncate text-lg font-medium leading-snug">{name}</span>
        <span className="tnum block text-sm text-muted transition-colors duration-500 group-hover:text-on-brand-muted group-focus-visible:text-on-brand-muted">
          {count} бүтээгдэхүүн
        </span>
      </span>
      <span className="grid size-14 shrink-0 place-items-center rounded-full border border-line bg-bg text-text transition-colors duration-500 group-hover:border-transparent group-hover:bg-primary-on-brand group-hover:text-brand-deep group-focus-visible:border-transparent group-focus-visible:bg-primary-on-brand group-focus-visible:text-brand-deep">
        <span className="relative block size-5" aria-hidden>
          <ArrowUpRight size={20} className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0" />
          <ArrowRight size={20} className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
        </span>
      </span>
    </Link>
  );
}
