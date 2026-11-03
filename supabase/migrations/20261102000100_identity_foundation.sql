-- M3 only: private identity and membership foundations. No commerce mutations.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shop_members (
  shop_id uuid not null references public.shops(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  role text not null check (role in ('owner', 'manager', 'staff')),
  created_at timestamptz not null default now(),
  primary key (shop_id, user_id)
);
create index shop_members_user_id_idx on public.shop_members(user_id, shop_id);

create function public.set_profile_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function public.set_profile_updated_at() from public, anon, authenticated;
create trigger profiles_updated before update on public.profiles
for each row execute function public.set_profile_updated_at();
create trigger shops_updated before update on public.shops
for each row execute function public.set_profile_updated_at();

create function public.create_user_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Never copy roles or authorization claims from user-editable metadata.
  insert into public.profiles(id) values(new.id);
  return new;
end;
$$;
revoke all on function public.create_user_profile() from public, anon, authenticated;
create trigger auth_user_profile after insert on auth.users
for each row execute function public.create_user_profile();
insert into public.profiles(id) select id from auth.users on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.shop_members enable row level security;

revoke all on public.profiles, public.shops, public.shop_members from anon, authenticated;
grant select on public.profiles, public.shops, public.shop_members to authenticated;
grant update(display_name) on public.profiles to authenticated;

create policy profiles_read_own on public.profiles for select to authenticated
using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy memberships_read_own on public.shop_members for select to authenticated
using (user_id = (select auth.uid()));
create policy shops_read_member on public.shops for select to authenticated
using (exists (
  select 1 from public.shop_members m
  where m.shop_id = shops.id and m.user_id = (select auth.uid())
));

-- Shop creation, membership changes and public discovery belong to later
-- milestones. No authenticated client can grant itself membership or a role.
commit;
