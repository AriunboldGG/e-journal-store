-- Цахим дэвтэр store: schema, Row Level Security, order placement.
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables --

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  phone text not null default '' check (phone = '' or phone ~ '^[0-9]{8}$'),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  sort_order integer not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  short_description text not null default '',
  description text not null default '',
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price > price),
  stock integer not null default 0 check (stock >= 0),
  category_id uuid not null references public.categories (id) on delete restrict,
  specs jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array'),
  season text not null default 'all' check (season in ('winter', 'spring-autumn', 'summer', 'all')),
  -- Empty array means one size (bags, scarves).
  sizes text[] not null default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);
create index products_active_created_idx on public.products (is_active, created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text not null default '',
  sort_order integer not null default 0
);

create index product_images_product_idx on public.product_images (product_id, sort_order);

create type public.order_status as enum ('pending', 'confirmed', 'delivering', 'completed', 'cancelled');
create type public.payment_method as enum ('qpay', 'bank_transfer', 'cash_on_delivery');
create type public.payment_status as enum ('unpaid', 'paid');

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  status public.order_status not null default 'pending',
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text not null check (phone ~ '^[0-9]{8}$'),
  district text not null check (char_length(district) between 2 and 40),
  address text not null check (char_length(address) between 5 and 300),
  note text check (note is null or char_length(note) <= 500),
  payment_method public.payment_method not null,
  -- Set to 'paid' only by the QPay callback handler (server side), never by the browser.
  payment_status public.payment_status not null default 'unpaid',
  qpay_invoice_id text,
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  -- Same key twice means the same order: guards against double submission.
  idempotency_key uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create index orders_user_created_idx on public.orders (user_id, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  size text check (size is null or char_length(size) between 1 and 20),
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 99)
);

create index order_items_order_idx on public.order_items (order_id);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null default '' check (phone = '' or phone ~ '^[0-9]{8}$'),
  email text not null default '' check (char_length(email) <= 254),
  message text not null check (char_length(message) between 10 and 2000),
  created_at timestamptz not null default now(),
  check (phone <> '' or email <> '')
);

-- ------------------------------------------------------ row level security --

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_messages enable row level security;

create policy "Categories are public"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "Active products are public"
  on public.products for select
  to anon, authenticated
  using (is_active);

create policy "Images of active products are public"
  on public.product_images for select
  to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

create policy "Users read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users read their own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users read items of their own orders"
  on public.order_items for select
  to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

create policy "Anyone can send a contact message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);
-- No select policy on contact_messages: only the dashboard (service role) reads them.

-- Orders and stock change only through place_order() below.
revoke insert, update, delete on public.orders, public.order_items from anon, authenticated;
revoke insert, update, delete on public.products, public.categories, public.product_images from anon, authenticated;
-- Users may change only their name and phone.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- ------------------------------------------------- profile on sign-up --

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text := coalesce(new.raw_user_meta_data ->> 'phone', '');
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80),
    case when v_phone ~ '^[0-9]{8}$' then v_phone else '' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------- place an order --
-- Recalculates prices from the database, checks and reduces stock, and
-- writes the order and its lines in one transaction. Row locks stop two
-- orders from selling the same last item.

create or replace function public.place_order(
  p_items jsonb,
  p_full_name text,
  p_phone text,
  p_district text,
  p_address text,
  p_note text,
  p_payment_method public.payment_method,
  p_idempotency_key uuid
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_existing text;
  v_order_id uuid;
  v_order_number text;
  v_subtotal integer := 0;
  -- TODO(owner): delivery fee policy is unknown; orders record 0 until it is set.
  v_delivery_fee integer := 0;
  v_line record;
  v_lines jsonb;
  v_wanted jsonb;
begin
  if v_user is null then
    raise exception 'NOT_AUTHENTICATED' using errcode = '28000';
  end if;

  select order_number into v_existing
  from public.orders
  where user_id = v_user and idempotency_key = p_idempotency_key;
  if v_existing is not null then
    return v_existing;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART' using errcode = 'P0001';
  end if;

  -- One row per product and size; then one row per product for the stock check.
  select jsonb_agg(jsonb_build_object('product_id', product_id, 'size', size, 'quantity', quantity))
  into v_lines
  from (
    select (e ->> 'product_id')::uuid as product_id,
           nullif(e ->> 'size', '') as size,
           sum((e ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) e
    group by 1, 2
  ) agg;

  select jsonb_agg(jsonb_build_object('product_id', product_id, 'quantity', quantity))
  into v_wanted
  from (
    select w.product_id, sum(w.quantity)::integer as quantity
    from jsonb_to_recordset(v_lines) as w(product_id uuid, size text, quantity integer)
    group by 1
  ) agg;

  -- A size must be one the product offers; one-size products take no size.
  if exists (
    select 1
    from jsonb_to_recordset(v_lines) as w(product_id uuid, size text, quantity integer)
    join public.products p on p.id = w.product_id
    where (cardinality(p.sizes) = 0 and w.size is not null)
       or (cardinality(p.sizes) > 0 and (w.size is null or not (w.size = any (p.sizes))))
  ) then
    raise exception 'BAD_SIZE' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from jsonb_to_recordset(v_wanted) as w(product_id uuid, quantity integer)
    where w.quantity is null or w.quantity < 1 or w.quantity > 99
  ) then
    raise exception 'BAD_QUANTITY' using errcode = 'P0001';
  end if;

  -- Lock the products in a stable order to avoid deadlocks.
  perform 1 from public.products p
  where p.id in (select w.product_id from jsonb_to_recordset(v_wanted) as w(product_id uuid, quantity integer))
  order by p.id
  for update;

  for v_line in
    select w.product_id, w.quantity, p.name, p.price, p.stock, p.is_active
    from jsonb_to_recordset(v_wanted) as w(product_id uuid, quantity integer)
    left join public.products p on p.id = w.product_id
  loop
    if v_line.name is null or not v_line.is_active then
      raise exception 'UNAVAILABLE:%', v_line.product_id using errcode = 'P0001';
    end if;
    if v_line.stock < v_line.quantity then
      raise exception 'OUT_OF_STOCK:%:%', v_line.product_id, v_line.stock using errcode = 'P0001';
    end if;
    v_subtotal := v_subtotal + v_line.price * v_line.quantity;
  end loop;

  v_order_number := 'TD-' || lpad(nextval('public.order_number_seq')::text, 6, '0');

  insert into public.orders (
    order_number, user_id, full_name, phone, district, address, note,
    payment_method, subtotal, delivery_fee, total, idempotency_key
  ) values (
    v_order_number, v_user, trim(p_full_name), p_phone, p_district, trim(p_address),
    nullif(trim(coalesce(p_note, '')), ''),
    p_payment_method, v_subtotal, v_delivery_fee, v_subtotal + v_delivery_fee, p_idempotency_key
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, product_name, size, unit_price, quantity)
  select v_order_id, p.id, p.name, w.size, p.price, w.quantity
  from jsonb_to_recordset(v_lines) as w(product_id uuid, size text, quantity integer)
  join public.products p on p.id = w.product_id;

  update public.products p
  set stock = p.stock - w.quantity
  from jsonb_to_recordset(v_wanted) as w(product_id uuid, quantity integer)
  where p.id = w.product_id;

  -- Fill in a blank profile name or phone from the first order.
  update public.profiles
  set full_name = case when full_name = '' then trim(p_full_name) else full_name end,
      phone = case when phone = '' then p_phone else phone end
  where id = v_user;

  return v_order_number;
end;
$$;

revoke all on function public.place_order(jsonb, text, text, text, text, text, public.payment_method, uuid) from public, anon;
grant execute on function public.place_order(jsonb, text, text, text, text, text, public.payment_method, uuid) to authenticated;

-- --------------------------------------------------- product image storage --

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;
