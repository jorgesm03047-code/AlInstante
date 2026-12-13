-- Payment data is accessed through the server. Explicitly remove direct grants
-- in projects where Supabase granted public-schema tables to browser roles.
revoke all privileges on table public.merchants, public.members, public.charges,
  public.attempts, public.payment_events from public, anon, authenticated;

-- Reassert RPC grants in case an existing project had different defaults.
revoke all privileges on function public.register_merchant(uuid, text),
  public.claim_payment(uuid, uuid),
  public.confirm_payment(text, uuid, text, text, integer, text, timestamptz),
  public.cancel_charge(uuid, uuid) from public, anon, authenticated;

grant execute on function public.register_merchant(uuid, text),
  public.claim_payment(uuid, uuid),
  public.confirm_payment(text, uuid, text, text, integer, text, timestamptz),
  public.cancel_charge(uuid, uuid) to service_role;
