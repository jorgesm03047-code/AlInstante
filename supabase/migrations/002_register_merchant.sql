create function public.register_merchant(p_user_id uuid, p_name text)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  commerce_id uuid;
begin
  if p_name is null or char_length(btrim(p_name)) not between 1 and 80 then
    raise exception 'Invalid merchant name';
  end if;

  -- Serialize registration for one user so concurrent requests cannot create orphan merchants.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select merchant_id into commerce_id from members where user_id = p_user_id;
  if found then
    return commerce_id;
  end if;

  insert into merchants(name, pey_account_id)
    values(btrim(p_name), '') returning id into commerce_id;
  insert into members(user_id, merchant_id) values(p_user_id, commerce_id);
  return commerce_id;
end;
$$;
revoke all on function public.register_merchant(uuid, text) from public, anon, authenticated;
grant execute on function public.register_merchant(uuid, text) to service_role;
