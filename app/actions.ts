"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, db, merchant } from "../lib/server";
import { isToken, parseCents } from "../lib/payment";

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

  try {
    const admin = db();
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (createError || !created.user) redirect("/registro?estado=error");

    const { error: merchantError } = await admin.rpc("register_merchant", {
      p_user_id: created.user.id,
      p_name: name,
    });
    if (merchantError) redirect("/registro?estado=error");

    const { error: signInError } = await (await auth()).auth.signInWithPassword({ email, password });
    if (signInError) redirect("/login");
  } catch (err) {
    if (err instanceof Error && err.message === "NEXT_REDIRECT") throw err;
    redirect("/registro?estado=error");
  }
  redirect("/panel");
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
