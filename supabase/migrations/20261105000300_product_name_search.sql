begin;
create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;
create index products_name_trgm_idx on public.products using gin(name extensions.gin_trgm_ops);
-- Word overlap, prefixes and trigram similarity tolerate extra pack words,
-- word order and small spelling differences; no exact phrase match is required.
create function public.product_name_score(p_name text,p_query text) returns real
language sql immutable set search_path='' as $$
  with q as(select left(btrim(regexp_replace(lower(coalesce(p_query,'')),'[^[:alnum:]]+',' ','g')),120) value),
  n as(select lower(p_name) value)
  select case when q.value='' then 1::real else greatest(
    extensions.similarity(n.value,q.value),extensions.word_similarity(q.value,n.value),
    (select count(*)::real / greatest(cardinality(regexp_split_to_array(q.value,' +')),1)
      from unnest(regexp_split_to_array(q.value,' +')) word
      where char_length(word)>=2 and strpos(n.value,word)>0)
  ) end from q,n;
$$;
create function public.search_offerings(p_query text,p_area text,p_category text,p_available boolean,p_shop_id uuid,p_product_id uuid,p_page integer)
returns setof public.shop_products language sql stable set search_path='' as $$
  select sp.* from public.shop_products sp join public.products p on p.id=sp.product_id join public.shops s on s.id=sp.shop_id
  where sp.is_listed and p.is_published and s.is_published and s.archived_at is null
    and public.product_name_score(p.name,p_query)>=0.3
    and strpos(lower(s.area),lower(left(coalesce(p_area,''),120)))>0
    and (coalesce(p_category,'')='' or p.category=p_category)
    and (not coalesce(p_available,false) or sp.availability='available')
    and (p_shop_id is null or sp.shop_id=p_shop_id)
    and (p_product_id is null or sp.product_id=p_product_id)
  order by public.product_name_score(p.name,p_query) desc,p.name,sp.product_id,sp.shop_id
  limit 13 offset greatest(0,least(coalesce(p_page,0),10000))*12;
$$;
create function public.search_inventory(p_shop_id uuid,p_query text,p_page integer)
returns setof public.shop_products language sql stable set search_path='' as $$
  select sp.* from public.shop_products sp join public.products p on p.id=sp.product_id
  where sp.shop_id=p_shop_id and public.seller_role(p_shop_id) is not null and public.product_name_score(p.name,p_query)>=0.3
  order by public.product_name_score(p.name,p_query) desc,p.name,sp.product_id
  limit 13 offset greatest(0,least(coalesce(p_page,0),10000))*12;
$$;
create function public.search_catalog(p_query text,p_page integer)
returns setof public.products language sql stable set search_path='' as $$
  select p.* from public.products p where p.is_published and public.product_name_score(p.name,p_query)>=0.3
  order by public.product_name_score(p.name,p_query) desc,p.name,p.id
  limit 13 offset greatest(0,least(coalesce(p_page,0),10000))*12;
$$;
revoke all on function public.product_name_score(text,text),public.search_offerings(text,text,text,boolean,uuid,uuid,integer),public.search_inventory(uuid,text,integer),public.search_catalog(text,integer) from public,anon,authenticated;
grant usage on schema extensions to anon,authenticated;
grant execute on function public.product_name_score(text,text),public.search_offerings(text,text,text,boolean,uuid,uuid,integer),public.search_catalog(text,integer) to anon,authenticated;
grant execute on function public.search_inventory(uuid,text,integer) to authenticated;
commit;
