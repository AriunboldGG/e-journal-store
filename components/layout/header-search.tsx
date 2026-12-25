"use client";

import Form from "next/form";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { cx } from "@/lib/format";

export function HeaderSearch({ className, id = "header-search" }: { className?: string; id?: string }) {
  const params = useSearchParams();
  return (
    <Form action="/products" role="search" aria-label="Сайтаас хайх" className={cx("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Бүтээгдэхүүн хайх
      </label>
      <Search
        size={18}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={params.get("q") ?? ""}
        key={params.get("q") ?? ""}
        placeholder="Хайх"
        enterKeyHint="search"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-line bg-surface-2 pl-10 pr-4 text-[0.9375rem] text-text placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
      />
    </Form>
  );
}
