"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, db, merchant, usesPeyTestAccount } from "../lib/server";
import { isToken, parseCents, PEY_TEST_CENTS } from "../lib/payment";

const isEmail = (value: string) => value.length > 3 && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function login(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const failPath = "/login?error=1";

  if (!isEmail(email) || !password || password.length > 128) redirect(failPath);

  let signInError = false;
  try {
    const client = await auth();
    const { error } = await client.auth.signInWithPassword({ email, password });
    signInError = Boolean(error);
  } catch {
    signInError = true;
  }
  if (signInError) redirect(failPath);
  redirect((await merchant()) ? "/panel" : "/registro");
}

export async function logout() {
  await (await auth()).auth.signOut();
  redirect("/");
}

export async function createCharge(form: FormData) {
  const m = await merchant();
  if (!m) redirect("/");
  const cents = parseCents(String(form.get("amount") ?? "").trim());
  const phone = String(form.get("phone") ?? "").replace(/[\s()-]/g, "");
  const concept = String(form.get("concept") ?? "").trim();
  if (!cents || !/^\d{10}$/.test(phone) || !concept || concept.length > 40) redirect("/panel?error=datos");
  if (usesPeyTestAccount(m.merchants) && cents !== PEY_TEST_CENTS) redirect("/panel?error=limite_prueba");
  const { data, error } = await db()
    .from("charges")
    .insert({ merchant_id: m.merchant_id, cents, phone, concept })
    .select("token")
    .single();
  if (error) redirect("/panel?error=guardar");
  redirect(`/panel?nuevo=${data.token}`);
}

export async function cancelCharge(form: FormData) {
  const m = await merchant();
  if (!m) redirect("/");
  const token = String(form.get("token") ?? "").trim();
  if (!isToken(token)) redirect("/panel?error=cancelar");
  const { data, error } = await db().rpc("cancel_charge", { p_merchant_id: m.merchant_id, p_token: token });
  if (error) redirect("/panel?error=cancelar");
  if (data === "in_progress") redirect("/panel?error=en_curso");
  if (data !== "cancelled") redirect("/panel?error=cancelar");
  revalidatePath("/panel");
  redirect("/panel");
}
