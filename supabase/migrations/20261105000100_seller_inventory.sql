begin;

alter table public.shops add column revision integer not null default 0 check (revision >= 0);
alter table public.products add column catalog_shop_id uuid references public.shops(id) on delete restrict,
  add column revision integer not null default 0 check (revision >= 0);
alter table public.shop_products add column revision integer not null default 0 check (revision >= 0);
create index products_catalog_shop_idx on public.products(catalog_shop_id, id);

create function public.seller_role(p_shop_id uuid) returns text
language sql stable security definer set search_path = '' as $$
  select role from public.shop_members where shop_id = p_shop_id and user_id = (select auth.uid());
$$;
revoke all on function public.seller_role(uuid) from public, anon;
grant execute on function public.seller_role(uuid) to authenticated;

create policy memberships_read_team on public.shop_members for select to authenticated
using (public.seller_role(shop_id) in ('owner','manager'));
create policy products_read_catalog_member on public.products for select to authenticated
using (public.seller_role(catalog_shop_id) is not null);
create function public.seller_has_product(p_product_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.shop_products sp join public.shop_members m on m.shop_id=sp.shop_id
    where sp.product_id=p_product_id and m.user_id=(select auth.uid()));
$$;
revoke all on function public.seller_has_product(uuid) from public,anon;
grant execute on function public.seller_has_product(uuid) to authenticated;
create policy products_read_offering_member on public.products for select to authenticated
using (public.seller_has_product(id));
-- Offering member access is independent of product policies, avoiding recursive RLS.
create policy offerings_read_member on public.shop_products for select to authenticated
using (public.seller_role(shop_id) is not null);
create policy identifiers_read_catalog_member on public.product_identifiers for select to authenticated
using (exists(select 1 from public.products p where p.id = product_id and public.seller_role(p.catalog_shop_id) is not null));

create table public.inventory_balances (
  shop_id uuid not null,
  product_id uuid not null,
  quantity integer not null default 0 check(quantity between 0 and 1000000000),
  revision integer not null default 0 check(revision >= 0),
  updated_at timestamptz not null default now(),
  primary key(shop_id, product_id),
  foreign key(shop_id, product_id) references public.shop_products(shop_id, product_id) on delete restrict
);
insert into public.inventory_balances(shop_id,product_id) select shop_id,product_id from public.shop_products;
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  product_id uuid not null,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  operation_id uuid not null,
  delta integer not null check(delta <> 0),
  quantity_after integer not null check(quantity_after between 0 and 1000000000),
  reason text not null check(char_length(btrim(reason)) between 1 and 300),
  created_at timestamptz not null default now(),
  unique(actor_id,operation_id),
  foreign key(shop_id,product_id) references public.inventory_balances(shop_id,product_id) on delete restrict
);
create index inventory_movements_shop_idx on public.inventory_movements(shop_id,created_at desc,id);
create table public.shop_audit_log (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete restrict,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  operation_id uuid not null,
  action text not null,
  details jsonb not null,
  created_at timestamptz not null default now(),
  unique(actor_id,operation_id)
);
create index shop_audit_log_shop_idx on public.shop_audit_log(shop_id,created_at desc,id);
create table public.seller_operations (
  actor_id uuid not null references public.profiles(id) on delete restrict,
  operation_id uuid not null,
  shop_id uuid not null references public.shops(id) on delete restrict,
  request jsonb not null,
  response jsonb not null,
  created_at timestamptz not null default now(),
  primary key(actor_id,operation_id)
);
alter table public.inventory_balances enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.shop_audit_log enable row level security;
alter table public.seller_operations enable row level security;
revoke all on public.inventory_balances,public.inventory_movements,public.shop_audit_log,public.seller_operations from public,anon,authenticated;
grant select on public.inventory_balances,public.inventory_movements,public.shop_audit_log to authenticated;
create policy inventory_read_member on public.inventory_balances for select to authenticated using(public.seller_role(shop_id) is not null);
create policy movements_read_member on public.inventory_movements for select to authenticated using(public.seller_role(shop_id) is not null);
create policy audit_read_member on public.shop_audit_log for select to authenticated using(public.seller_role(shop_id) is not null);
-- The operation ledger is intentionally RPC-only, including reads.

create function public.seller_command(p_shop_id uuid, p_action text, p_payload jsonb, p_operation_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_shop uuid := p_shop_id;
  v_role text;
  v_archived timestamptz;
  v_request jsonb := jsonb_build_object('shop_id',p_shop_id,'action',p_action,'payload',p_payload);
  v_previous public.seller_operations%rowtype;
  v_result jsonb;
  v_product uuid;
  v_target uuid;
  v_target_role text;
  v_quantity bigint;
  v_delta integer;
  v_allowed text[];
begin
  if v_actor is null then raise exception 'permission_denied' using errcode='42501'; end if;
  if p_operation_id is null or p_payload is null or jsonb_typeof(p_payload) <> 'object'
    or octet_length(p_payload::text) > 12000 then raise exception 'invalid_input' using errcode='22023'; end if;
  v_allowed := case p_action
    when 'create_shop' then array['name']
    when 'update_shop' then array['name','description','area','business_hours','is_published','revision']
    when 'archive_shop' then array[]::text[] when 'restore_shop' then array[]::text[]
    when 'create_product' then array['name','description','category','unit','is_published','price_centavos']
    when 'update_product' then array['product_id','name','description','category','unit','is_published','revision']
    when 'attach_product' then array['product_id','price_centavos']
    when 'update_listing' then array['product_id','price_centavos','is_listed','availability','revision']
    when 'set_availability' then array['product_id','availability','revision']
    when 'adjust_stock' then array['product_id','delta','reason']
    when 'set_member' then array['user_id','role']
    when 'remove_member' then array['user_id']
    when 'transfer_owner' then array['user_id']
    when 'set_barcode' then array['product_id','barcode']
    when 'remove_barcode' then array['product_id','barcode']
    else null end;
  if v_allowed is null or not(p_payload ?& v_allowed)
    or exists(select 1 from jsonb_object_keys(p_payload) k where not(k = any(v_allowed)))
    or exists(select 1 from jsonb_each(p_payload) e where e.value = 'null'::jsonb)
    then raise exception 'invalid_input' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_actor::text || p_operation_id::text,0));
  select * into v_previous from public.seller_operations where actor_id=v_actor and operation_id=p_operation_id;
  if found then
    if v_previous.request <> v_request then raise exception 'operation_conflict' using errcode='22023'; end if;
    if public.seller_role(v_previous.shop_id) is null then raise exception 'permission_denied' using errcode='42501'; end if;
    return v_previous.response;
  end if;
  if p_action = 'create_shop' then
    if p_shop_id is not null then raise exception 'invalid_input' using errcode='22023'; end if;
    insert into public.shops(name) values(btrim(p_payload->>'name')) returning id into v_shop;
    insert into public.shop_members(shop_id,user_id,role) values(v_shop,v_actor,'owner');
    v_result := jsonb_build_object('shop_id',v_shop);
  else
    if public.seller_role(v_shop) is null then raise exception 'permission_denied' using errcode='42501'; end if;
    select archived_at into v_archived from public.shops where id=v_shop for update;
    v_role := public.seller_role(v_shop);
    if v_role is null then raise exception 'permission_denied' using errcode='42501'; end if;
    if v_archived is not null and p_action <> 'restore_shop' then raise exception 'shop_archived' using errcode='22023'; end if;
    if p_action in ('set_member','remove_member','transfer_owner','archive_shop','restore_shop') and v_role <> 'owner'
      or p_action not in ('adjust_stock','set_availability','set_member','remove_member','transfer_owner','archive_shop','restore_shop') and v_role not in ('owner','manager')
      then raise exception 'permission_denied' using errcode='42501'; end if;
    v_product := (p_payload->>'product_id')::uuid;
    v_target := (p_payload->>'user_id')::uuid;
    case p_action
    when 'update_shop' then
      update public.shops set name=btrim(p_payload->>'name'),description=p_payload->>'description',area=p_payload->>'area',business_hours=p_payload->>'business_hours',is_published=(p_payload->>'is_published')::boolean,revision=revision+1
      where id=v_shop and revision=(p_payload->>'revision')::integer;
      if not found then raise exception 'stale_revision' using errcode='40001'; end if;
    when 'archive_shop','restore_shop' then
      update public.shops set archived_at=case when p_action='archive_shop' then now() else null end,is_published=false,revision=revision+1 where id=v_shop;
    when 'create_product' then
      insert into public.products(name,description,category,unit,is_published,catalog_shop_id)
      values(btrim(p_payload->>'name'),p_payload->>'description',p_payload->>'category',btrim(p_payload->>'unit'),(p_payload->>'is_published')::boolean,v_shop) returning id into v_product;
      insert into public.shop_products(shop_id,product_id,price_centavos) values(v_shop,v_product,(p_payload->>'price_centavos')::integer);
      insert into public.inventory_balances(shop_id,product_id) values(v_shop,v_product);
    when 'update_product' then
      if not exists(select 1 from public.products where id=v_product and catalog_shop_id=v_shop) then raise exception 'permission_denied' using errcode='42501'; end if;
      update public.products set name=btrim(p_payload->>'name'),description=p_payload->>'description',category=p_payload->>'category',unit=btrim(p_payload->>'unit'),is_published=(p_payload->>'is_published')::boolean,revision=revision+1
      where id=v_product and revision=(p_payload->>'revision')::integer;
      if not found then raise exception 'stale_revision' using errcode='40001'; end if;
    when 'attach_product' then
      if not exists(select 1 from public.products where id=v_product and (is_published or catalog_shop_id=v_shop)) then raise exception 'product_unavailable' using errcode='22023'; end if;
      insert into public.shop_products(shop_id,product_id,price_centavos) values(v_shop,v_product,(p_payload->>'price_centavos')::integer);
      insert into public.inventory_balances(shop_id,product_id) values(v_shop,v_product);
    when 'update_listing','set_availability' then
      update public.shop_products set availability=p_payload->>'availability',
        price_centavos=case when p_action='update_listing' then (p_payload->>'price_centavos')::integer else price_centavos end,
        is_listed=case when p_action='update_listing' then (p_payload->>'is_listed')::boolean else is_listed end,revision=revision+1
      where shop_id=v_shop and product_id=v_product and revision=(p_payload->>'revision')::integer;
      if not found then raise exception 'stale_revision' using errcode='40001'; end if;
    when 'adjust_stock' then
      v_delta := (p_payload->>'delta')::integer;
      if v_delta=0 or v_delta is null or abs(v_delta::bigint)>1000000000 then raise exception 'invalid_input' using errcode='22023'; end if;
      select quantity::bigint+v_delta into v_quantity from public.inventory_balances where shop_id=v_shop and product_id=v_product for update;
      if not found then raise exception 'product_unavailable' using errcode='22023'; end if;
      if v_quantity < 0 then raise exception 'insufficient_stock' using errcode='22023'; end if;
      if v_quantity > 1000000000 then raise exception 'stock_limit' using errcode='22023'; end if;
      update public.inventory_balances set quantity=v_quantity::integer,revision=revision+1,updated_at=now() where shop_id=v_shop and product_id=v_product;
      insert into public.inventory_movements(shop_id,product_id,actor_id,operation_id,delta,quantity_after,reason)
      values(v_shop,v_product,v_actor,p_operation_id,v_delta,v_quantity::integer,btrim(p_payload->>'reason'));
    when 'set_member','remove_member','transfer_owner' then
      select role into v_target_role from public.shop_members where shop_id=v_shop and user_id=v_target;
      if p_action='transfer_owner' then
        if v_target_role is null or v_target=v_actor then raise exception 'invalid_input' using errcode='22023'; end if;
        update public.shop_members set role='owner' where shop_id=v_shop and user_id=v_target;
        update public.shop_members set role='manager' where shop_id=v_shop and user_id=v_actor;
      else
        if p_action='set_member' and p_payload->>'role' not in ('manager','staff') then raise exception 'invalid_input' using errcode='22023'; end if;
        if v_target_role='owner' and (select count(*) from public.shop_members where shop_id=v_shop and role='owner') <= 1
          then raise exception 'last_owner' using errcode='22023'; end if;
        if p_action='remove_member' then
          delete from public.shop_members where shop_id=v_shop and user_id=v_target;
          if not found then raise exception 'member_unavailable' using errcode='22023'; end if;
        else
          insert into public.shop_members(shop_id,user_id,role) values(v_shop,v_target,p_payload->>'role') on conflict(shop_id,user_id) do update set role=excluded.role;
        end if;
      end if;
    when 'set_barcode','remove_barcode' then
      if not exists(select 1 from public.products where id=v_product and catalog_shop_id=v_shop) then raise exception 'permission_denied' using errcode='42501'; end if;
      if p_action='set_barcode' then
        insert into public.product_identifiers(product_id,barcode) values(v_product,p_payload->>'barcode');
      else
        delete from public.product_identifiers where product_id=v_product and barcode=p_payload->>'barcode';
        if not found then raise exception 'identifier_unavailable' using errcode='22023'; end if;
      end if;
    else raise exception 'invalid_input' using errcode='22023';
    end case;
    v_result := jsonb_strip_nulls(jsonb_build_object('shop_id',v_shop,'product_id',v_product,'quantity',v_quantity));
  end if;
  insert into public.shop_audit_log(shop_id,actor_id,operation_id,action,details) values(v_shop,v_actor,p_operation_id,p_action,p_payload);
  insert into public.seller_operations(actor_id,operation_id,shop_id,request,response) values(v_actor,p_operation_id,v_shop,v_request,v_result);
  return v_result;
end;
$$;
revoke all on function public.seller_command(uuid,text,jsonb,uuid) from public,anon;
grant execute on function public.seller_command(uuid,text,jsonb,uuid) to authenticated;
commit;
