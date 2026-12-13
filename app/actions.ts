"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, db, env, merchant, usesPeyTestAccount } from "../lib/server";
import { isToken, parseCents, PEY_TEST_CENTS } from "../lib/payment";

const isEmail = (value: string) => value.length > 3 && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function login(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const onboarding = form.get("next") === "registro";
  const failPath = onboarding ? "/login?error=1&next=registro" : "/login?error=1";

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
  redirect(onboarding || !(await merchant()) ? "/registro" : "/panel");
}

export async function register(form: FormData) {
  if (form.get("terms") !== "on") redirect("/registro?estado=terminos");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "").trim();
  if (!isEmail(email) || password.length < 8 || password.length > 72 || !name || name.length > 80) {
    redirect("/registro?estado=error");
  }

  const callback = new URL("/auth/confirmar", env("APP_ORIGIN"));
  const client = await auth();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: callback.href,
      data: { merchant_name: name },
    },
  });
  if (error) redirect("/registro?estado=error");
  if (data.session) {
    await client.auth.signOut({ scope: "local" });
    redirect("/registro?estado=configuracion");
  }
  redirect("/registro?estado=correo");
}

export async function registerMerchant(form: FormData) {
  const {
    data: { user },
  } = await (await auth()).auth.getUser();
  if (!user) redirect("/login?next=registro");
  const name = String(form.get("name") ?? "").trim();
  if (!name || name.length > 80) redirect("/registro?estado=error");

  const { error } = await db().rpc("register_merchant", { p_user_id: user.id, p_name: name });
  redirect(error ? "/registro?estado=error" : "/panel");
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
