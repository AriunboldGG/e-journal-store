import { seasonFilters, type ProductFilters, type Season, type SortKey } from "./types";

export const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "new", label: "Шинэ" },
  { value: "price-asc", label: "Үнэ өсөхөөр" },
  { value: "price-desc", label: "Үнэ буурахаар" },
];

type RawParams = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

function money(v: string): number | null {
  const n = Number.parseInt(v.replace(/\D/g, ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** URL query → filters. Unknown or malformed values fall back to defaults. */
export function parseFilters(params: RawParams): ProductFilters {
  const sort = one(params.sort);
  const page = Number.parseInt(one(params.page), 10);
  const category = one(params.category);
  const season = one(params.season) as Season;
  return {
    q: one(params.q).slice(0, 60),
    category: /^[a-z0-9-]{1,40}$/.test(category) ? category : "",
    season: (seasonFilters as string[]).includes(season) ? season : "",
    min: money(one(params.min)),
    max: money(one(params.max)),
    inStock: one(params.stock) === "1",
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "new",
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 1000) : 1,
  };
}

/** Filters → query string, dropping defaults so URLs stay short. */
export function filtersToQuery(f: Partial<ProductFilters>): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category) p.set("category", f.category);
  if (f.season) p.set("season", f.season);
  if (f.min !== null && f.min !== undefined) p.set("min", String(f.min));
  if (f.max !== null && f.max !== undefined) p.set("max", String(f.max));
  if (f.inStock) p.set("stock", "1");
  if (f.sort && f.sort !== "new") p.set("sort", f.sort);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
