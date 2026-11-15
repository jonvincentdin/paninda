begin;
create table public.product_photos (
  id uuid primary key,
  product_id uuid not null references public.products(id) on delete restrict,
  object_path text not null unique,
  sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
  bytes integer not null check(bytes between 1 and 160000),
  width integer not null check(width between 1 and 1024),
  height integer not null check(height between 1 and 1024),
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique(product_id,sha256),
  check(object_path=product_id::text||'/'||id::text||'.jpg')
);
create index product_photos_product_idx on public.product_photos(product_id,id);
create table public.product_photo_features (
  photo_id uuid primary key references public.product_photos(id) on delete cascade,
  model_version text not null,
  embedding real[] not null check(array_length(embedding,1)=512)
);
alter table public.product_photos enable row level security;
alter table public.product_photo_features enable row level security;
revoke all on public.product_photos,public.product_photo_features from public,anon,authenticated;
grant select on public.product_photos to anon,authenticated;
grant all on public.product_photos,public.product_photo_features to service_role;
create policy product_photos_read on public.product_photos for select to anon,authenticated
using(exists(select 1 from public.products p where p.id=product_id));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-photos','product-photos',false,160000,array['image/jpeg']);
create policy product_photo_object_read on storage.objects for select to anon,authenticated
using(bucket_id='product-photos' and exists(select 1 from public.product_photos p where p.object_path=name));

-- Trusted image service only. Actor comes from Auth /user validation, never client claims.
create function public.commit_product_photo(p_actor uuid,p_product uuid,p_photo uuid,p_hash text,p_bytes integer,p_width integer,p_height integer,p_embedding real[],p_model text)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_shop uuid; v_existing uuid; v_archived timestamptz;
begin
  select catalog_shop_id into v_shop from public.products where id=p_product;
  if v_shop is null then raise exception 'product_unavailable'; end if;
  select archived_at into v_archived from public.shops where id=v_shop for update;
  if v_archived is not null or not exists(select 1 from public.shop_members where shop_id=v_shop and user_id=p_actor and role in ('owner','manager')) then raise exception 'permission_denied'; end if;
  select id into v_existing from public.product_photos where product_id=p_product and sha256=p_hash;
  if v_existing is not null then return v_existing; end if;
  if (select count(*) from public.product_photos where product_id=p_product)>=8 then raise exception 'photo_limit'; end if;
  if p_model<>'ppshituv2-pplcnetv2-base-v1-center-1' or array_length(p_embedding,1)<>512 or exists(select 1 from unnest(p_embedding) n where n is null or n not between -1 and 1) then raise exception 'invalid_features'; end if;
  insert into public.product_photos(id,product_id,object_path,sha256,bytes,width,height,created_by)
    values(p_photo,p_product,p_product::text||'/'||p_photo::text||'.jpg',p_hash,p_bytes,p_width,p_height,p_actor);
  insert into public.product_photo_features values(p_photo,p_model,p_embedding);
  insert into public.shop_audit_log(shop_id,actor_id,operation_id,action,details)
    values(v_shop,p_actor,p_photo,'add_product_photo',jsonb_build_object('product_id',p_product,'photo_id',p_photo));
  return p_photo;
end;
$$;
create function public.remove_product_photo(p_actor uuid,p_photo uuid) returns text
language plpgsql security definer set search_path='' as $$
declare v_shop uuid; v_product uuid; v_path text; v_archived timestamptz;
begin
  select p.catalog_shop_id,photo.product_id,photo.object_path into v_shop,v_product,v_path from public.product_photos photo join public.products p on p.id=photo.product_id where photo.id=p_photo;
  if v_shop is null then return null; end if;
  select archived_at into v_archived from public.shops where id=v_shop for update;
  if v_archived is not null or not exists(select 1 from public.shop_members where shop_id=v_shop and user_id=p_actor and role in ('owner','manager')) then raise exception 'permission_denied'; end if;
  delete from public.product_photos where id=p_photo;
  if found then insert into public.shop_audit_log(shop_id,actor_id,operation_id,action,details)
    values(v_shop,p_actor,gen_random_uuid(),'remove_product_photo',jsonb_build_object('product_id',v_product,'photo_id',p_photo)); end if;
  return v_path;
end;
$$;
revoke all on function public.commit_product_photo(uuid,uuid,uuid,text,integer,integer,integer,real[],text),public.remove_product_photo(uuid,uuid) from public,anon,authenticated;
grant execute on function public.commit_product_photo(uuid,uuid,uuid,text,integer,integer,integer,real[],text),public.remove_product_photo(uuid,uuid) to service_role;
commit;
