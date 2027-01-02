/**
 * Copies the store name and products from the Цахим дэвтэр API into lib/data/.
 * Run: npm run sync   (reads STORE_* from .env.store, which git ignores)
 *
 * Why a copy and not live calls: signing in ends the account's other sessions,
 * so the website signs in once and then only rotates the refresh token.
 * Only public fields are written; cost price and stock value never are.
 */
import { readFileSync, writeFileSync } from "node:fs";

const { STORE_API_URL: API, STORE_CDN_URL: CDN, STORE_PHONE, STORE_PIN } = process.env;
if (!API || !CDN || !STORE_PHONE || !STORE_PIN) {
  console.error("Set STORE_API_URL, STORE_CDN_URL, STORE_PHONE and STORE_PIN in .env.store");
  process.exit(1);
}

const SESSION = ".env.store-session";
const out = (name) => new URL(`../lib/data/${name}`, import.meta.url);

async function request(path, { token, body } = {}) {
  const response = await fetch(new URL(path, API), {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw Object.assign(new Error(`${path}: HTTP ${response.status}`), { status: response.status });
  return response.json();
}

async function accessToken() {
  let tokens;
  try {
    const { refresh } = JSON.parse(readFileSync(SESSION, "utf8"));
    tokens = await request("/auth/refresh/", { body: { refresh } });
  } catch (error) {
    // No saved session, or the server ended it. Anything else is a real failure.
    if (error.status && error.status !== 401) throw error;
    console.log("Signing in (this signs the account out on other devices).");
    tokens = await request("/auth/login/", {
      body: {
        identifier: STORE_PHONE,
        pin: STORE_PIN,
        install_id: "2f6b6a52-9a1e-4c55-9d2b-7b0f3c1e5a10",
        platform: "android",
        device_model: "Web store sync",
      },
    });
  }
  // A refresh token works once, so keep the new one straight away.
  writeFileSync(SESSION, JSON.stringify({ refresh: tokens.refresh }));
  return tokens.access;
}

/** The app stores "-" for "no colour" or "no size". */
const clean = (value) => {
  const text = (value ?? "").trim();
  return text === "-" ? "" : text;
};

const token = await accessToken();
const tenant = await request("/auth/tenant", { token });

const rows = [];
for (let page = 1; ; page++) {
  const data = await request(`/catalog/products/?page=${page}`, { token });
  rows.push(...data.results);
  if (!data.next) break;
}

const categories = new Map();
/** The app allows two categories with one name; the site shows them as one. */
function categoryFor(row) {
  const name = clean(row.category_name) || "Бусад";
  const key = name.toLocaleLowerCase("mn");
  if (!categories.has(key)) {
    const id = String(row.category ?? 0);
    categories.set(key, { id, name, slug: `c${id}`, sort_order: 0 });
  }
  return categories.get(key);
}

const active = rows.filter((row) => row.status === "active");
const priced = active.filter((row) => Number(row.sell_price) > 0);
let featured = 0;

const products = priced.map((row) => {
  const category = categoryFor(row);
  const variants = row.variants
    .filter((v) => v.status === "active")
    .map((v) => ({
      color: clean(v.color),
      size: clean(v.size) || null,
      stock: Math.max(0, (v.stock ?? []).reduce((n, s) => n + s.quantity_available, 0)),
    }));
  const file = (row.processed && row.image) || row.original;
  return {
    id: String(row.id),
    name: row.name.trim(),
    slug: String(row.id),
    short_description: "",
    description: "",
    price: Math.round(Number(row.sell_price)),
    stock: variants.reduce((n, v) => n + v.stock, 0),
    code: row.code ?? "",
    variants,
    category_id: category.id,
    category_slug: category.slug,
    category_name: category.name,
    sizes: [...new Set(variants.map((v) => v.size).filter(Boolean))],
    specs: [],
    // The newest eight with a photo lead the home page.
    is_featured: Boolean(file) && featured++ < 8,
    created_at: row.created_at ?? null,
    images: [{ url: file ? new URL(file, `${CDN}/`).toString() : "/product-placeholder.svg", alt: row.name.trim() }],
  };
});

// The list comes newest first; keep that order when the API sends no date.
const now = Date.now();
products.forEach((p, i) => (p.created_at ??= new Date(now - i * 1000).toISOString()));

const sorted = [...categories.values()].sort((a, b) => a.name.localeCompare(b.name, "mn"));
sorted.forEach((c, i) => (c.sort_order = i + 1));

writeFileSync(out("store.json"), JSON.stringify({ name: tenant.name.trim().slice(0, 40) }, null, 2) + "\n");
writeFileSync(out("store-catalog.json"), JSON.stringify({ categories: sorted, products }, null, 2) + "\n");
console.log(
  `${tenant.name}: ${products.length} products in ${sorted.length} categories. ` +
    `Left out: ${active.length - priced.length} with no price.`,
);
