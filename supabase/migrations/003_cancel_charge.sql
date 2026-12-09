alter table public.charges
  add column if not exists cancelled_at timestamptz;

create or replace function public.claim_payment(p_token uuid, p_checked uuid default null) returns public.attempts
language plpgsql set search_path = public as $$
declare c charges; m merchants; a attempts;
begin
  select * into c from charges where token = p_token for update;
  if not found or c.paid_at is not null or c.cancelled_at is not null then return null; end if;
  update attempts set state = 'expired' where charge_id = c.id and state = 'waiting'
    and id = p_checked and expires_at + interval '2 minutes' < now();
  if exists (select from attempts where charge_id = c.id and state in ('sending','waiting')) then
    return null;
  end if;
  select * into m from merchants where id = c.merchant_id;
  insert into attempts(charge_id, bank_account_id) values(c.id, m.pey_account_id) returning * into a;
  return a;
end;
$$;

create or replace function public.cancel_charge(p_merchant_id uuid, p_token uuid) returns text
language plpgsql set search_path = public as $$
declare c charges;
begin
  select * into c from charges where token = p_token and merchant_id = p_merchant_id for update;
  if not found then return 'not_found'; end if;
  if c.paid_at is not null or exists (select from attempts where charge_id = c.id and state = 'paid') then
    return 'paid';
  end if;
  if c.cancelled_at is not null then
    return 'cancelled';
  end if;
  if exists (select from attempts where charge_id = c.id and state in ('sending', 'waiting')) then
    return 'in_progress';
  end if;
  update charges set cancelled_at = now() where id = c.id;
  return 'cancelled';
end;
$$;

revoke all on function public.cancel_charge(uuid, uuid) from public, anon, authenticated;
grant execute on function public.cancel_charge(uuid, uuid) to service_role;

