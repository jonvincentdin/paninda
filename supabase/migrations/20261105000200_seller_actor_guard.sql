begin;
-- Bind persisted/retried commands to the account that prepared them, even if
-- another tab changes the shared browser Auth session before a request is sent.
alter function public.seller_command(uuid,text,jsonb,uuid) rename to seller_execute;
revoke all on function public.seller_execute(uuid,text,jsonb,uuid) from public,anon,authenticated;
create function public.seller_command(p_shop_id uuid,p_action text,p_payload jsonb,p_operation_id uuid,p_expected_actor uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or p_expected_actor is distinct from auth.uid() then
    raise exception 'permission_denied' using errcode='42501';
  end if;
  return public.seller_execute(p_shop_id,p_action,p_payload,p_operation_id);
end;
$$;
revoke all on function public.seller_command(uuid,text,jsonb,uuid,uuid) from public,anon;
grant execute on function public.seller_command(uuid,text,jsonb,uuid,uuid) to authenticated;
commit;
