// Builds supabase/seed.sql from supabase/demo-data.json so both stay in step.
// Run: node scripts/generate-seed-sql.mjs
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../supabase/demo-data.json", import.meta.url), "utf8"));
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);

let sql = `-- DEMO DATA. Жишээ өгөгдөл. Generated from supabase/demo-data.json by
-- scripts/generate-seed-sql.mjs. Replace every product before launch.
-- Image URLs point at the site's own /products/*.jpg demo photos (Pexels).

begin;

`;
sql += "insert into public.categories (id, name, slug, sort_order) values\n";
sql += data.categories.map((c) => `  (${q(c.id)}, ${q(c.name)}, ${q(c.slug)}, ${c.sort_order})`).join(",\n");
sql += "\non conflict (id) do update set name = excluded.name, slug = excluded.slug, sort_order = excluded.sort_order;\n\n";

const catId = Object.fromEntries(data.categories.map((c) => [c.slug, c.id]));
sql += "insert into public.products (id, name, slug, short_description, description, price, compare_at_price, stock, category_id, specs, season, sizes, is_featured, is_active, created_at, code, variants) values\n";
sql += data.products
  .map(
    (p) =>
      `  (${q(p.id)}, ${q(p.name)}, ${q(p.slug)}, ${q(p.short_description)}, ${q(p.description)}, ${p.price}, ${p.compare_at_price ?? "null"}, ${p.stock}, ${q(catId[p.category])}, ${q(JSON.stringify(p.specs))}::jsonb, ${q(p.season)}, ${q(`{${p.sizes.map((z) => `"${z}"`).join(",")}}`)}::text[], ${p.is_featured}, true, ${q(p.created_at)}, ${q(p.code)}, ${q(JSON.stringify(p.variants))}::jsonb)`,
  )
  .join(",\n");
sql += "\non conflict (id) do update set name = excluded.name, slug = excluded.slug, short_description = excluded.short_description, description = excluded.description, price = excluded.price, compare_at_price = excluded.compare_at_price, stock = excluded.stock, category_id = excluded.category_id, specs = excluded.specs, season = excluded.season, sizes = excluded.sizes, is_featured = excluded.is_featured, code = excluded.code, variants = excluded.variants;\n\n";

sql += `delete from public.product_images where product_id in (${data.products.map((p) => q(p.id)).join(", ")});\n`;
sql += "insert into public.product_images (product_id, url, alt, sort_order) values\n";
sql += data.products
  .flatMap((p) => p.images.map((img, i) => `  (${q(p.id)}, ${q(img.url)}, ${q(img.alt)}, ${i})`))
  .join(",\n");
sql += ";\n\ncommit;\n";

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("wrote supabase/seed.sql");
