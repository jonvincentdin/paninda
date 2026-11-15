begin;

alter table public.profiles
  add column email_verified_at timestamptz;

create function public.confirm_own_email_access() returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_claims jsonb := auth.jwt();
  v_method text;
  v_proof_at bigint;
  v_auth_email text;
  v_verified_at timestamptz;
begin
  if v_user is null then
    raise exception 'permission_denied' using errcode = '42501';
  end if;

  v_method := v_claims #>> '{amr,0,method}';
  v_proof_at := nullif(v_claims #>> '{amr,0,timestamp}', '')::bigint;
  select email into v_auth_email from auth.users where id = v_user;

  if v_method not in ('magiclink', 'otp')
    or v_proof_at is null
    or to_timestamp(v_proof_at) < now() - interval '15 minutes'
    or to_timestamp(v_proof_at) > now() + interval '1 minute'
    or lower(coalesce(v_claims ->> 'email', '')) <> lower(coalesce(v_auth_email, ''))
  then
    raise exception 'recent_email_proof_required' using errcode = '42501';
  end if;

  update public.profiles
  set email_verified_at = coalesce(email_verified_at, now())
  where id = v_user
  returning email_verified_at into v_verified_at;

  if v_verified_at is null then
    raise exception 'profile_unavailable' using errcode = '22023';
  end if;
  return v_verified_at;
end;
$$;

revoke all on function public.confirm_own_email_access() from public, anon;
grant execute on function public.confirm_own_email_access() to authenticated;

commit;
