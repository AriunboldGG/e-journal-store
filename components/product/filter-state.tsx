"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useOptimistic, useTransition,type ReactNode } from "react";
import { cx } from "@/lib/format";

type Ctx = { pending: boolean; query: string; update: (changes: Record<string, string | null>) => void };

const FilterContext = createContext<Ctx | null>(null);

/** Shares one navigation transition between the filter controls and the results. */
export function FilterStateProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  // The controls show the choice at once; the URL and results follow.
  const [query, setQuery] = useOptimistic(params.toString());

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      const next = new URLSearchParams(query);
      for (const [k, v] of Object.entries(changes)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in changes)) next.delete("page");
      const qs = next.toString();
      startTransition(() => {
        setQuery(qs);
        router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
      });
    },
    [query, router, setQuery],
  );

  return <FilterContext value={{ pending, query, update }}>{children}</FilterContext>;
}

export function useFilterState(): Ctx {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error("useFilterState needs <FilterStateProvider>");
  return ctx;
}

/** Dims the results while new ones load, without hiding them. */
export function ResultsFrame({ children }: { children: ReactNode }) {
  const { pending } = useFilterState();
  return (
    <div
      aria-busy={pending}
      className={cx("transition-opacity duration-200", pending && "pointer-events-none opacity-50")}
    >
      {children}
    </div>
  );
}
