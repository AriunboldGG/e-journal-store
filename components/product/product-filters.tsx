"use client";

import { Dialog } from "radix-ui";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { seasonFilters, seasonLabel, type Category } from "@/lib/data/types";
import { sortOptions } from "@/lib/data/filters";
import { cx } from "@/lib/format";
import { useFilterState } from "./filter-state";

function useCurrent() {
  const params = useSearchParams();
  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    season: params.get("season") ?? "",
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    stock: params.get("stock") === "1",
    sort: params.get("sort") ?? "new",
    activeCount:
      (params.get("category") ? 1 : 0) +
      (params.get("season") ? 1 : 0) +
      (params.get("min") || params.get("max") ? 1 : 0) +
      (params.get("stock") === "1" ? 1 : 0),
    key: params.toString(),
  };
}

function SearchBox({ id }: { id: string }) {
  const { update } = useFilterState();
  const current = useCurrent();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    update({ q: q || null });
  };
  return (
    <form role="search" aria-label="Бүтээгдэхүүнээс хайх" onSubmit={onSubmit} className="relative">
      <label htmlFor={id} className="sr-only">
        Бүтээгдэхүүн хайх
      </label>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id={id}
        key={current.q}
        name="q"
        type="search"
        defaultValue={current.q}
        placeholder="Нэрээр хайх"
        enterKeyHint="search"
        autoComplete="off"
        className="field rounded-full pl-11"
      />
    </form>
  );
}

function FilterFields({ categories, idPrefix, onDone }: { categories: Category[]; idPrefix: string; onDone?: () => void }) {
  const { update } = useFilterState();
  const current = useCurrent();
  const [priceError, setPriceError] = useState<string | null>(null);

  const applyPrice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const min = String(fd.get("min") ?? "").replace(/\D/g, "");
    const max = String(fd.get("max") ?? "").replace(/\D/g, "");
    if (min && max && Number(min) > Number(max)) {
      setPriceError("Доод үнэ дээд үнээс их байна.");
      return;
    }
    setPriceError(null);
    update({ min: min || null, max: max || null });
    onDone?.();
  };

  const options = [{ slug: "", name: "Бүгд" }, ...categories];

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-muted">Ангилал</legend>
        <ul className="space-y-1">
          {options.map((c) => {
            const active = current.category === c.slug;
            return (
              <li key={c.slug || "all"}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    update({ category: c.slug || null });
                    onDone?.();
                  }}
                  className={cx(
                    "flex min-h-11 w-full items-center justify-between rounded-[12px] border px-3.5 text-left transition-colors",
                    active
                      ? "border-accent/60 bg-accent/10 text-text"
                      : "border-transparent text-muted hover:bg-surface-2 hover:text-text",
                  )}
                >
                  {c.name}
                  {active ? <span className="size-2 rounded-full bg-accent" aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-muted">Улирал</legend>
        <div className="flex flex-wrap gap-2">
          {[{ value: "", label: "Бүгд" }, ...seasonFilters.map((v) => ({ value: v, label: seasonLabel[v] }))].map((o) => {
            const active = current.season === o.value;
            return (
              <button
                key={o.value || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  update({ season: o.value || null });
                  onDone?.();
                }}
                className={cx(
                  "inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9375rem] transition-colors",
                  active
                    ? "border-accent/60 bg-accent/10 text-text"
                    : "border-line text-muted hover:border-line-strong hover:text-text",
                )}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <form onSubmit={applyPrice} key={`${current.min}-${current.max}`} noValidate>
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-muted">Үнэ (₮)</legend>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={`${idPrefix}-min`} className="mb-1 block text-sm text-muted">
                Доод
              </label>
              <input
                id={`${idPrefix}-min`}
                name="min"
                inputMode="numeric"
                pattern="[0-9]*"
                defaultValue={current.min}
                placeholder="0"
                className="field tnum"
                aria-invalid={priceError ? true : undefined}
                aria-describedby={priceError ? `${idPrefix}-price-error` : undefined}
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-max`} className="mb-1 block text-sm text-muted">
                Дээд
              </label>
              <input
                id={`${idPrefix}-max`}
                name="max"
                inputMode="numeric"
                pattern="[0-9]*"
                defaultValue={current.max}
                placeholder="500000"
                className="field tnum"
                aria-invalid={priceError ? true : undefined}
              />
            </div>
          </div>
          {priceError ? (
            <p id={`${idPrefix}-price-error`} className="error-text" role="alert">
              {priceError}
            </p>
          ) : null}
          <button type="submit" className="btn btn-secondary btn-sm mt-3 w-full">
            Үнээр шүүх
          </button>
        </fieldset>
      </form>

      <StockToggle key={String(current.stock)} id={`${idPrefix}-stock`} initial={current.stock} />

      {current.activeCount > 0 ? (
        <button
          type="button"
          onClick={() => {
            update({ category: null, season: null, min: null, max: null, stock: null });
            onDone?.();
          }}
          className="link text-sm"
        >
          Шүүлтүүр арилгах
        </button>
      ) : null}
    </div>
  );
}

/** Flips at once; the URL catches up in the background. */
function StockToggle({ id, initial }: { id: string; initial: boolean }) {
  const { update } = useFilterState();
  const [checked, setChecked] = useState(initial);
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        id={id}
        type="checkbox"
        className="check"
        checked={checked}
        onChange={(e) => {
          setChecked(e.target.checked);
          update({ stock: e.target.checked ? "1" : null });
        }}
      />
      <span>Зөвхөн бэлэн байгаа</span>
    </label>
  );
}

export function ProductFilters({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const current = useCurrent();
  return (
    <>
      {/* Desktop column */}
      <aside aria-label="Шүүлтүүр" className="hidden lg:block">
        <div className="panel sticky top-28 space-y-7 p-5">
          <SearchBox id="filter-search" />
          <FilterFields categories={categories} idPrefix="d" />
        </div>
      </aside>

      {/* Mobile bar */}
      <div className="flex gap-2 lg:hidden">
        <div className="min-w-0 flex-1">
          <SearchBox id="filter-search-mobile" />
        </div>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger
            className="btn btn-secondary relative shrink-0 px-3.5 sm:px-4"
            aria-label={current.activeCount > 0 ? `Шүүлтүүр, ${current.activeCount} идэвхтэй` : "Шүүлтүүр"}
          >
            <SlidersHorizontal size={18} aria-hidden />
            <span className="hidden sm:inline">Шүүлтүүр</span>
            {current.activeCount > 0 ? (
              <span className="tnum grid size-5 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink">
                {current.activeCount}
              </span>
            ) : null}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay fixed inset-0 z-50 bg-overlay" />
            <Dialog.Content
              className="sheet-right fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-line bg-bg focus:outline-none"
              aria-describedby={undefined}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <Dialog.Title className="font-display text-lg font-medium">Шүүлтүүр</Dialog.Title>
                <Dialog.Close className="icon-btn" aria-label="Шүүлтүүр хаах">
                  <X size={22} aria-hidden />
                </Dialog.Close>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <FilterFields categories={categories} idPrefix="m" onDone={() => setOpen(false)} />
              </div>
              <div className="border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                <Dialog.Close className="btn btn-primary w-full">Үр дүнг харах</Dialog.Close>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </>
  );
}

export function SortSelect() {
  const { update } = useFilterState();
  const current = useCurrent();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="shrink-0 text-sm text-muted">
        Эрэмбэ
      </label>
      <select
        id="sort"
        value={current.sort}
        onChange={(e) => update({ sort: e.target.value === "new" ? null : e.target.value })}
        className="field min-h-11 w-auto py-2 text-[0.9375rem]"
      >
        {sortOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
