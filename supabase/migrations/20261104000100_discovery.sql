begin;

alter table public.shops
  add column description text not null default '' check (char_length(description) <= 1000),
  add column area text not null default '' check (char_length(area) <= 120),
  add column business_hours text not null default '' check (char_length(business_hours) <= 500),
  add column is_published boolean not null default false;
create index shops_discovery_idx on public.shops(name, id) where is_published and archived_at is null;
grant select(id, name, description, area, business_hours, is_published, archived_at, updated_at)
  on public.shops to anon;
create policy shops_read_published on public.shops for select to anon, authenticated
using (is_published and archived_at is null);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null check (category in ('pantry','bakery','fresh','drinks','household','other')),
  unit text not null check (char_length(btrim(unit)) between 1 and 40),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_discovery_idx on public.products(category, name, id) where is_published;
create trigger products_updated before update on public.products for each row execute function public.set_profile_updated_at();

create table public.product_identifiers (
  product_id uuid not null references public.products(id) on delete cascade,
  barcode text primary key check (barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'),
  created_at timestamptz not null default now()
);
create index product_identifiers_product_idx on public.product_identifiers(product_id);

create table public.shop_products (
  shop_id uuid not null references public.shops(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  price_centavos integer not null check (price_centavos >= 0),
  availability text not null default 'unknown' check (availability in ('unknown','available','unavailable')),
  is_listed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key(shop_id, product_id)
);
create index shop_products_product_idx on public.shop_products(product_id, shop_id);
create trigger shop_products_updated before update on public.shop_products for each row execute function public.set_profile_updated_at();

create table public.saved_stores (
  user_id uuid not null references public.profiles(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, shop_id)
);
create index saved_stores_shop_idx on public.saved_stores(shop_id);

alter table public.products enable row level security;
alter table public.product_identifiers enable row level security;
alter table public.shop_products enable row level security;
alter table public.saved_stores enable row level security;
revoke all on public.products, public.product_identifiers, public.shop_products, public.saved_stores from public, anon, authenticated;
grant select on public.products, public.product_identifiers, public.shop_products to anon, authenticated;
grant select, insert, delete on public.saved_stores to authenticated;

create policy products_read_published on public.products for select to anon, authenticated using (is_published);
create policy identifiers_read_published on public.product_identifiers for select to anon, authenticated
using (exists(select 1 from public.products p where p.id = product_id and p.is_published));
create policy offerings_read_published on public.shop_products for select to anon, authenticated
using (is_listed
  and exists(select 1 from public.shops s where s.id = shop_id and s.is_published and s.archived_at is null)
  and exists(select 1 from public.products p where p.id = product_id and p.is_published));
create policy saved_read_own on public.saved_stores for select to authenticated using (user_id = (select auth.uid()));
create policy saved_insert_own on public.saved_stores for insert to authenticated
with check (user_id = (select auth.uid()) and exists(
  select 1 from public.shops s where s.id = shop_id and s.is_published and s.archived_at is null));
create policy saved_delete_own on public.saved_stores for delete to authenticated using (user_id = (select auth.uid()));

commit;
