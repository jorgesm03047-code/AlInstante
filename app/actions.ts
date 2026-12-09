"use server";
import { redirect } from "next/navigation";
import { auth, db, merchant } from "../lib/server";
import {parseCents} from "../lib/payment";

export async function login(form: FormData) {
  const client = await auth();
  const { error } = await client.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(), password: String(form.get("password") ?? "")
  });
  redirect(error ? "/?error=1" : "/panel");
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
  const {data,error} = await db().from("charges").insert({merchant_id:m.merchant_id,cents,phone,concept})
    .select("token").single();
  if (error) redirect("/panel?error=guardar");
  redirect(`/panel?nuevo=${data.token}`);
}
