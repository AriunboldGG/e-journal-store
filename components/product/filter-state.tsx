"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useTransition, type ReactNode } from "react";
import { cx } from "@/lib/format";

type Ctx = { pending: boolean; update: (changes: Record<string, string | null>) => void };

const FilterContext = createContext<Ctx | null>(null);

/** Shares one navigation transition between the filter controls and the results. */
export function FilterStateProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(changes)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in changes)) next.delete("page");
      const qs = next.toString();
      startTransition(() => {
        router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
      });
    },
    [params, router],
  );

  return <FilterContext value={{ pending, update }}>{children}</FilterContext>;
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
