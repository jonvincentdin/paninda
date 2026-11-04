begin;
-- Canonical GTIN-14 prevents UPC/EAN leading-zero variants mapping to two products.
create function public.valid_gtin14(value text) returns boolean
language sql immutable strict set search_path = '' as $$
  select value ~ '^[0-9]{14}$' and (
    select sum((ascii(substr(value, position, 1)) - 48) *
      case when position % 2 = 1 then 3 else 1 end)
    from generate_series(1, 14) as position
  ) % 10 = 0;
$$;
update public.product_identifiers set barcode = lpad(barcode,14,'0');
alter table public.product_identifiers drop constraint product_identifiers_barcode_check;
alter table public.product_identifiers add constraint product_identifiers_barcode_check
check(public.valid_gtin14(barcode));
commit;
