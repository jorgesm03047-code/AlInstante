import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isToken, PEY_TEST_CENTS } from "./payment";

export function env(key: string) {
  const value = process.env[key];
  if (!value) throw new Error(`Falta configurar ${key}`);
  return value;
}

export const db = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});

export async function auth() {
  const jar = await cookies();
  return createServerClient(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY"), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (entries) => {
        try {
          entries.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components cannot write cookies.
        }
      },
    },
  });
}

export async function merchant() {
  const client = await auth();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data, error } = await db().from("members").select("merchant_id, merchants(name, pey_account_id)")
    .eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  return data;
}

const publicChargeFields =
  "id,cents,concept,paid_at,cancelled_at,reference,merchants(name, pey_account_id)" as const;

export async function charge(token: string, forPayment = false) {
  if (!isToken(token)) return null;
  const charges = db().from("charges");
  const query = forPayment ? charges.select(`${publicChargeFields},phone`) : charges.select(publicChargeFields);
  const { data, error } = await query.eq("token", token).maybeSingle();
  if (error) throw error;
  return data;
}

export async function status(id: string, paidAt: string | null, cancelledAt: string | null = null) {
  if (paidAt) return "paid";
  const { data, error } = await db().from("attempts").select("state,expires_at").eq("charge_id", id);
  if (error) throw error;
  if (data.some((a) => a.state === "paid")) return "paid";
  if (cancelledAt) return "cancelled";
  if (data.some((a) => a.state === "sending")) return "waiting";
  if (data.some((a) => a.state === "waiting" && Date.parse(a.expires_at) + 120_000 > Date.now()))
    return "waiting";
  if (data.some((a) => a.state === "expired" || a.state === "waiting")) return "expired";
  return data.some((a) => a.state === "failed") ? "failed" : "pending";
}

export async function attemptSnapshot(id: string, paidAt: string | null, cancelledAt: string | null = null) {
  if (paidAt) return { state: "paid", uncertain: false };
  const { data, error } = await db().from("attempts").select("state,expires_at").eq("charge_id", id);
  if (error) throw error;
  if (data.some((a) => a.state === "paid")) return { state: "paid", uncertain: false };
  if (cancelledAt) return { state: "cancelled", uncertain: false };
  if (data.some((a) => a.state === "sending")) return { state: "waiting", uncertain: true };
  if (data.some((a) => a.state === "waiting" && Date.parse(a.expires_at) + 120_000 > Date.now()))
    return { state: "waiting", uncertain: false };
  if (data.some((a) => a.state === "expired" || a.state === "waiting")) return { state: "expired", uncertain: false };
  return { state: data.some((a) => a.state === "failed") ? "failed" : "pending", uncertain: false };
}

export function merchantName(value: unknown) {
  const row = Array.isArray(value) ? value[0] : value;
  return typeof row?.name === "string" ? row.name : "Comercio";
}


export function receiverReady(value: unknown) {
  const row = Array.isArray(value) ? value[0] : value;
  return typeof row?.pey_account_id === "string" && row.pey_account_id.length > 0;
}


export function isPeyTestAccount(accountId: unknown) {
  const configured = process.env.PEY_TEST_ACCOUNT_ID;
  return Boolean(configured && accountId === configured);
}

export function usesPeyTestAccount(value: unknown) {
  const row = Array.isArray(value) ? value[0] : value;
  return isPeyTestAccount(row?.pey_account_id);
}

export function checkoutState(state: string, receiver: unknown, cents: number) {
  if (state === "pending" && !receiverReady(receiver)) return "unconfigured";
  if (["pending", "expired", "failed"].includes(state) &&
      usesPeyTestAccount(receiver) && cents !== PEY_TEST_CENTS) return "test_limit";
  return state;
}
