import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import demo from "@/supabase/demo-data.json";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  Category,
  Product,
  ProductFilters,
  ProductPage,
  ProductSpec,
  Season,
} from "./types";

export const PAGE_SIZE = 8;

/* ---------------------------------------------------------------- demo --- */

type DemoProduct = (typeof demo.products)[number];

const demoCategories: Category[] = demo.categories;

function fromDemo(p: DemoProduct): Product {
  const cat = demoCategories.find((c) => c.slug === p.category)!;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    short_description: p.short_description,
    description: p.description,
    price: p.price,
    compare_at_price: p.compare_at_price,
    stock: p.stock,
    category_id: cat.id,
    category_slug: cat.slug,
    category_name: cat.name,
    season: p.season as Season,
    sizes: p.sizes,
    specs: p.specs,
    is_featured: p.is_featured,
    created_at: p.created_at,
    images: p.images,
  };
}

const demoProducts: Product[] = demo.products.map(fromDemo);

/* ------------------------------------------------------------ supabase --- */

const PRODUCT_SELECT =
  "id, name, slug, short_description, description, price, compare_at_price, stock, category_id, specs, season, sizes, is_featured, created_at, categories!inner(name, slug), product_images(url, alt, sort_order)";

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  category_id: string;
  specs: ProductSpec[] | null;
  season: Season;
  sizes: string[] | null;
  is_featured: boolean;
  created_at: string;
  categories: { name: string; slug: string } | { name: string; slug: string }[];
  product_images: { url: string; alt: string; sort_order: number }[] | null;
};

function fromRow(row: ProductRow): Product {
  const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    short_description: row.short_description,
    description: row.description,
    price: row.price,
    compare_at_price: row.compare_at_price,
    stock: row.stock,
    category_id: row.category_id,
    category_slug: cat?.slug ?? "",
    category_name: cat?.name ?? "",
    season: row.season,
    sizes: row.sizes ?? [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    is_featured: row.is_featured,
    created_at: row.created_at,
    images: (row.product_images ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(({ url, alt }) => ({ url, alt })),
  };
}

/** Characters that would break a PostgREST `or()` filter. */
function cleanQuery(q: string): string {
  return q.replace(/[%_,()*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

/* ------------------------------------------------------------- queries --- */

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  if (!isSupabaseConfigured) return demoCategories;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, name, slug, sort_order")
    .order("sort_order");
  if (error) throw new Error(`categories: ${error.message}`);
  return data;
}

export async function getProducts(filters: ProductFilters): Promise<ProductPage> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const requested = Math.max(1, filters.page);
  const q = cleanQuery(filters.q);

  if (!isSupabaseConfigured) {
    const needle = q.toLocaleLowerCase("mn");
    let list = demoProducts.filter((p) => {
      if (filters.category && p.category_slug !== filters.category) return false;
      if (filters.season && p.season !== filters.season && p.season !== "all") return false;
      if (filters.inStock && p.stock <= 0) return false;
      if (filters.min !== null && p.price < filters.min) return false;
      if (filters.max !== null && p.price > filters.max) return false;
      if (
        needle &&
        !`${p.name} ${p.short_description}`.toLocaleLowerCase("mn").includes(needle)
      )
        return false;
      return true;
    });
    list = list.sort((a, b) => {
      if (filters.sort === "price-asc") return a.price - b.price;
      if (filters.sort === "price-desc") return b.price - a.price;
      return b.created_at.localeCompare(a.created_at);
    });
    const total = list.length;
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    // A page past the end (old link, edited URL) shows the last page instead of an empty grid.
    const page = Math.min(requested, pageCount);
    const start = (page - 1) * PAGE_SIZE;
    return { items: list.slice(start, start + PAGE_SIZE), total, page, pageCount };
  }

  const fetchPage = async (page: number) => {
    let query = createPublicClient()
      .from("products")
      .select(PRODUCT_SELECT, { count: "exact" })
      .eq("is_active", true);
    if (filters.category) query = query.eq("categories.slug", filters.category);
    if (filters.season) query = query.in("season", [filters.season, "all"]);
    if (filters.inStock) query = query.gt("stock", 0);
    if (filters.min !== null) query = query.gte("price", filters.min);
    if (filters.max !== null) query = query.lte("price", filters.max);
    if (q) query = query.or(`name.ilike.%${q}%,short_description.ilike.%${q}%`);
    if (filters.sort === "price-asc") query = query.order("price", { ascending: true });
    else if (filters.sort === "price-desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });
    const start = (page - 1) * PAGE_SIZE;
    return query.range(start, start + PAGE_SIZE - 1);
  };

  let page = requested;
  let { data, error, count } = await fetchPage(page);
  // PostgREST answers an offset past the end with PGRST103 and the real count; retry the last page.
  if (error?.code === "PGRST103" && page > 1) {
    const { count: total } = await fetchPage(1);
    page = Math.max(1, Math.ceil((total ?? 0) / PAGE_SIZE));
    ({ data, error, count } = await fetchPage(page));
  }
  if (error) throw new Error(`products: ${error.message}`);
  const total = count ?? 0;
  return {
    items: (data as unknown as ProductRow[]).map(fromRow),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  if (!isSupabaseConfigured) {
    return demoProducts.filter((p) => p.is_featured).slice(0, limit);
  }
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`featured: ${error.message}`);
  return (data as unknown as ProductRow[]).map(fromRow);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  if (!isSupabaseConfigured) return demoProducts.find((p) => p.slug === slug) ?? null;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`product: ${error.message}`);
  return data ? fromRow(data as unknown as ProductRow) : null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  if (!isSupabaseConfigured) {
    const same = demoProducts.filter(
      (p) => p.category_id === product.category_id && p.id !== product.id,
    );
    const others = demoProducts.filter(
      (p) => p.category_id !== product.category_id && p.is_featured,
    );
    return [...same, ...others].slice(0, limit);
  }
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(limit);
  if (error) throw new Error(`related: ${error.message}`);
  return (data as unknown as ProductRow[]).map(fromRow);
}

/** Every active product, newest first. The catalog is small enough for this. */
export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  if (!isSupabaseConfigured) {
    return demoProducts.slice().sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`all products: ${error.message}`);
  return (data as unknown as ProductRow[]).map(fromRow);
}

export async function getAllProductSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  if (!isSupabaseConfigured) return demoProducts.map((p) => p.slug);
  const { data, error } = await createPublicClient()
    .from("products")
    .select("slug")
    .eq("is_active", true);
  if (error) throw new Error(`slugs: ${error.message}`);
  return data.map((r) => r.slug);
}

/** Current price and stock for cart lines, read fresh (never cached). */
export async function getCartSnapshot(
  ids: string[],
): Promise<Array<Pick<Product, "id" | "name" | "slug" | "price" | "stock" | "images">>> {
  if (ids.length === 0) return [];
  if (!isSupabaseConfigured) {
    return demoProducts
      .filter((p) => ids.includes(p.id))
      .map(({ id, name, slug, price, stock, images }) => ({ id, name, slug, price, stock, images }));
  }
  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, name, slug, price, stock, product_images(url, alt, sort_order)")
    .eq("is_active", true)
    .in("id", ids);
  if (error) throw new Error(`cart: ${error.message}`);
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    price: r.price,
    stock: r.stock,
    images: (r.product_images ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(({ url, alt }) => ({ url, alt })),
  }));
}
