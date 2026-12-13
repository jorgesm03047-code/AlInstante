-- A hosted checkout holds the same reservation as a push notification.
-- Its expiration stays null because Pey does not document a way to revoke it.
alter table public.attempts
  add column if not exists hosted boolean not null default false,
  add column if not exists hosted_link_id text unique;

alter table public.attempts add constraint hosted_attempt_shape
  check (
    (not hosted and hosted_link_id is null)
    or (hosted and expires_at is null)
  );

create function public.claim_hosted_payment(p_token uuid, p_checked uuid, p_account text)
returns public.attempts
language plpgsql set search_path = public as $$
declare a attempts;
begin
  -- claim_payment serializes both methods on the charge row.
  select * into a from claim_payment(p_token, p_checked);
  if a.id is null then return null; end if;
  if p_account is null or a.bank_account_id <> p_account then
    raise exception 'The receiving account changed';
  end if;
  update attempts set hosted = true where id = a.id returning * into a;
  return a;
end;
$$;

create function public.confirm_hosted_payment(p_event text, p_attempt uuid, p_link text,
  p_transaction text, p_cents integer, p_reference text, p_paid_at timestamptz)
returns boolean
language plpgsql set search_path = public as $$
declare a attempts;
begin
  select * into a from attempts
    where id = p_attempt and hosted and hosted_link_id = p_link and state in ('waiting', 'paid');
  if not found then return false; end if;
  return confirm_payment(p_event, a.id, p_transaction, a.bank_account_id, p_cents, p_reference, p_paid_at);
end;
$$;

revoke all on function public.claim_hosted_payment(uuid, uuid, text),
  public.confirm_hosted_payment(text, uuid, text, text, integer, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.claim_hosted_payment(uuid, uuid, text),
  public.confirm_hosted_payment(text, uuid, text, text, integer, text, timestamptz)
  to service_role;
