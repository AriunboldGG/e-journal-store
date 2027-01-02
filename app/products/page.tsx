import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Package, SearchX, ShoppingBag } from "lucide-react";
import { getCategories, getProducts } from "@/lib/data/catalog";
import { parseFilters } from "@/lib/data/filters";
import { ProductCard, ProductCardSkeleton } from "@/components/product/product-card";
import { ProductFilters, SortSelect } from "@/components/product/product-filters";
import { FilterStateProvider, ResultsFrame } from "@/components/product/filter-state";
import { Pagination } from "@/components/product/pagination";
import { formatPrice } from "@/lib/format";
import { TitleIcon } from "@/components/layout/title-icon";

export const metadata: Metadata = {
  title: "Бүтээгдэхүүн",
  description:
    "Эмэгтэй, эрэгтэй, хүүхдийн хувцас, гутал, цүнх. Ангиллаар шүүж, хэмжээгээ сонгоод онлайнаар захиалаарай.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <div className="pb-8 pt-6 sm:pt-10">
        <h1 className="flex items-center gap-3 font-display text-[2rem] font-medium leading-tight tracking-[-0.03em] sm:text-5xl">
          <TitleIcon icon={ShoppingBag} />
          Бүтээгдэхүүн
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Та хүссэн бүтээгдэхүүнээ ангиллаар шүүж, хэмжээгээ сонгоод онлайнаар захиалаарай.
        </p>
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <FilterStateProvider>
          <div className="grid gap-6 lg:grid-cols-[264px_1fr] lg:gap-8">
            <FiltersSlot />
            <div className="min-w-0">
              <ResultsFrame>
                <Suspense fallback={<GridSkeleton />}>
                  <Results searchParams={searchParams} />
                </Suspense>
              </ResultsFrame>
            </div>
          </div>
        </FilterStateProvider>
      </Suspense>
    </div>
  );
}

async function FiltersSlot() {
  const categories = await getCategories();
  return <ProductFilters categories={categories} />;
}

async function Results({ searchParams }: { searchParams: PageProps<"/products">["searchParams"] }) {
  const filters = parseFilters(await searchParams);
  const [result, categories] = await Promise.all([getProducts(filters), getCategories()]);
  const category = categories.find((c) => c.slug === filters.category);

  const active: string[] = [];
  if (filters.q) active.push(`“${filters.q}”`);
  if (category) active.push(category.name);
  if (filters.min !== null || filters.max !== null)
    active.push(
      `${filters.min !== null ? formatPrice(filters.min) : "₮0"}–${filters.max !== null ? formatPrice(filters.max) : "…"}`,
    );

  return (
    <section aria-labelledby="results-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="results-heading" className="flex items-center gap-2 text-muted" aria-live="polite">
          <Package size={18} className="shrink-0 text-primary-text" aria-hidden />
          <span>
            <span className="tnum font-semibold text-text">{result.total}</span> бүтээгдэхүүн
            {category ? <span> · {category.name}</span> : null}
          </span>
        </h2>
        <SortSelect />
      </div>

      {result.items.length === 0 ? (
        <div className="panel flex flex-col items-center px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full border border-line bg-surface-2">
            <SearchX size={24} className="text-muted" aria-hidden />
          </span>
          <p className="mt-5 font-display text-xl font-medium">Тохирох бүтээгдэхүүн олдсонгүй</p>
          {active.length > 0 ? (
            <p className="mt-2 max-w-md text-muted">Шүүлтүүр: {active.join(", ")}. Шүүлтүүрээ багасгаад дахин оролдоно уу.</p>
          ) : null}
          <Link href="/products" className="btn btn-secondary mt-6">
            Бүх бүтээгдэхүүн харах
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {result.items.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} priority={i < 2} />
            </li>
          ))}
        </ul>
      )}
      <Pagination filters={filters} pageCount={result.pageCount} />
    </section>
  );
}

function GridSkeleton() {
  return (
    <div role="status" aria-label="Ачаалж байна">
      <div className="mb-5 flex justify-between">
        <div className="skeleton h-6 w-32" />
        <div className="skeleton h-11 w-44 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[264px_1fr] lg:gap-8">
      <div className="hidden h-[560px] rounded-[20px] bg-surface lg:block" />
      <div className="lg:hidden">
        <div className="skeleton h-12 w-full rounded-full" />
      </div>
      <GridSkeleton />
    </div>
  );
}
