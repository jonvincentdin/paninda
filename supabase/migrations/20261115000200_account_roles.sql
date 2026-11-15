begin;

alter table public.profiles
  add column account_role text;

update public.profiles p
set account_role = case
  when exists(select 1 from public.shop_members m where m.user_id = p.id) then 'seller'
  when (select u.raw_user_meta_data ->> 'account_role' from auth.users u where u.id = p.id) in ('customer','seller')
    then (select u.raw_user_meta_data ->> 'account_role' from auth.users u where u.id = p.id)
  else 'customer'
end;

alter table public.profiles
  alter column account_role set default 'customer',
  alter column account_role set not null,
  add constraint profiles_account_role_check check(account_role in ('customer','seller'));

create or replace function public.create_user_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_account_role text;
begin
  -- Account type selects a product surface. Shop membership remains the
  -- authorization source for every seller resource and command.
  v_account_role := case
    when new.raw_user_meta_data ->> 'account_role' in ('customer','seller')
      then new.raw_user_meta_data ->> 'account_role'
    else 'customer'
  end;
  insert into public.profiles(id,account_role) values(new.id,v_account_role);
  return new;
end;
$$;
revoke all on function public.create_user_profile() from public, anon, authenticated;

create function public.enforce_seller_membership() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists(
    select 1 from public.profiles p
    where p.id = new.user_id and p.account_role = 'seller'
  ) then
    raise exception 'seller_account_required' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_seller_membership() from public, anon, authenticated;
create trigger shop_members_require_seller
before insert or update of user_id on public.shop_members
for each row execute function public.enforce_seller_membership();

drop policy saved_read_own on public.saved_stores;
drop policy saved_insert_own on public.saved_stores;
drop policy saved_delete_own on public.saved_stores;
create policy saved_read_own on public.saved_stores for select to authenticated
using(user_id = (select auth.uid()) and exists(
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.account_role = 'customer'));
create policy saved_insert_own on public.saved_stores for insert to authenticated
with check(user_id = (select auth.uid()) and exists(
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.account_role = 'customer')
  and exists(select 1 from public.shops s where s.id = shop_id and s.is_published and s.archived_at is null));
create policy saved_delete_own on public.saved_stores for delete to authenticated
using(user_id = (select auth.uid()) and exists(
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.account_role = 'customer'));

create or replace function public.seller_command(
  p_shop_id uuid,
  p_action text,
  p_payload jsonb,
  p_operation_id uuid,
  p_expected_actor uuid
) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_expected_actor is distinct from auth.uid() then
    raise exception 'permission_denied' using errcode = '42501';
  end if;
  if not exists(
    select 1 from public.profiles p
    where p.id = auth.uid() and p.account_role = 'seller'
  ) then
    raise exception 'seller_account_required' using errcode = '42501';
  end if;
  return public.seller_execute(p_shop_id,p_action,p_payload,p_operation_id);
end;
$$;
revoke all on function public.seller_command(uuid,text,jsonb,uuid,uuid) from public, anon;
grant execute on function public.seller_command(uuid,text,jsonb,uuid,uuid) to authenticated;

commit;
