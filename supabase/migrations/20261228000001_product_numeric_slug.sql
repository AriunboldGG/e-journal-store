-- Product pages live at /product/<12 digits>. New rows get a number on their own;
-- rows that still have a word address are given one below.
alter table public.products
  alter column slug set default (floor(random() * 900000000000) + 100000000000)::bigint::text;

update public.products
set slug = (floor(random() * 900000000000) + 100000000000)::bigint::text
where slug !~ '^[0-9]{12}$';
