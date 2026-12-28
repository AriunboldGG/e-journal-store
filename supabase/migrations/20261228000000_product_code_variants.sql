-- Product code and colour/size stock, as the Цахим дэвтэр admin app shows them.
-- Orders still check the product's total stock only.
alter table public.products
  add column code text not null default '',
  add column variants jsonb not null default '[]'::jsonb check (jsonb_typeof(variants) = 'array');
