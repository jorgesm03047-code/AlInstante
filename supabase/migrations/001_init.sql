create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pey_account_id text not null
);
create table public.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id)
);
create table public.charges (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id),
  token uuid not null unique default gen_random_uuid(),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  cents integer not null check (cents between 1 and 100000000),
  concept text not null check (char_length(concept) between 1 and 40),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  reference text
);
create index on public.charges (merchant_id, created_at desc);
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  charge_id uuid not null references public.charges(id),
  bank_account_id text not null,
  state text not null default 'sending' check (state in ('sending','waiting','failed','expired','paid')),
  pey_id text unique,
  expires_at timestamptz
);
create unique index on public.attempts(charge_id) where state in ('sending','waiting');
create table public.payment_events (
  id text primary key,
  attempt_id uuid not null references public.attempts(id),
  received_at timestamptz not null default now()
);
alter table public.merchants enable row level security;
alter table public.members enable row level security;
alter table public.charges enable row level security;
alter table public.attempts enable row level security;
alter table public.payment_events enable row level security;

create function public.claim_payment(p_token uuid, p_checked uuid default null) returns public.attempts
language plpgsql set search_path = public as $$
declare c charges; m merchants; a attempts;
begin
  select * into c from charges where token = p_token for update;
  if not found or c.paid_at is not null then return null; end if;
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

create function public.confirm_payment(p_event text, p_attempt uuid, p_transaction text, p_account text,
  p_cents integer, p_reference text, p_paid_at timestamptz) returns boolean
language plpgsql set search_path = public as $$
declare a attempts; c charges;
begin
  select * into a from attempts where id = p_attempt;
  if not found then return false; end if;
  select * into c from charges where id = a.charge_id for update;
  select * into a from attempts where id = p_attempt for update;
  if a.state = 'failed' or a.bank_account_id <> p_account or c.cents <> p_cents
     or (a.pey_id is not null and a.pey_id <> p_transaction) then return false; end if;
  insert into payment_events(id, attempt_id) values(p_event, a.id) on conflict do nothing;
  if not found then return true; end if;
  update attempts set state = 'paid', pey_id = p_transaction where id = a.id;
  update charges set paid_at = p_paid_at, reference = p_reference
    where id = a.charge_id and paid_at is null;
  return true;
end;
$$;
revoke execute on function public.claim_payment(uuid,uuid) from public, anon, authenticated;
revoke execute on function public.confirm_payment(text,uuid,text,text,integer,text,timestamptz) from public, anon, authenticated;
grant execute on function public.claim_payment(uuid,uuid) to service_role;
grant execute on function public.confirm_payment(text,uuid,text,text,integer,text,timestamptz) to service_role;

-- Required when new tables are not automatically exposed in Supabase.
grant select, insert, update on public.merchants, public.members, public.charges,
  public.attempts, public.payment_events to service_role;
