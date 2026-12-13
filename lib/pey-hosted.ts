import "server-only";
import { isToken } from "./payment";
import { db, env } from "./server";

const peyLinkId = /^[0-9A-HJKMNP-TV-Z]{26}$/;

export function hostedCheckoutUrl(id: unknown) {
  return typeof id === "string" && peyLinkId.test(id) ? `https://app.pey.mx/payment-link/${id}` : null;
}

export async function getHostedCheckout(id: string, key: string) {
  if (!hostedCheckoutUrl(id)) throw new Error("Identificador de Pey inválido");
  const response = await fetch(`https://api.pey.mx/payment-link/${id}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("No se pudo comprobar el checkout de Pey");
  const data = await response.json();
  if (data.id !== id) throw new Error("Identificador de checkout inesperado");
  return data;
}

export function isSingleCodiCheckout(link: { isMultiplePayments?: unknown; hasTip?: unknown; paymentMethods?: unknown }) {
  return link.isMultiplePayments === false && link.hasTip === false &&
    Array.isArray(link.paymentMethods) && link.paymentMethods.length === 1 &&
    link.paymentMethods[0] === "CODI";
}

export async function confirmHostedEvent(event: { paymentLinkId?: unknown; status?: unknown }, eventId: string) {
  if (event.status !== "PAID") return 204;
  if (typeof event.paymentLinkId !== "string" || !hostedCheckoutUrl(event.paymentLinkId)) return 400;
  const client = db();
  const { data: attempt, error } = await client.from("attempts")
    .select("id")
    .eq("hosted", true)
    .eq("hosted_link_id", event.paymentLinkId)
    .maybeSingle();
  if (error) return 503;
  if (!attempt) return 204;

  // The signed webhook is a notification. Match the payment against Pey's
  // authoritative checkout before changing the order.
  const link = await getHostedCheckout(event.paymentLinkId, env("PEY_API_KEY"));
  const tx = Array.isArray(link.transactions) && link.transactions.length === 1 ? link.transactions[0] : null;
  const cents = typeof link.amount === "number" ? Math.round(link.amount * 100) : NaN;
  if (!isSingleCodiCheckout(link) || link.status !== "PAID" || link.remainingAmount !== 0 ||
      link.transactionCount !== 1 || link.clientReferenceId !== attempt.id || !isToken(attempt.id) ||
      !tx || tx.paymentMethod !== "CODI" || typeof tx.amount !== "number" ||
      Math.round(tx.amount * 100) !== cents || !Number.isSafeInteger(cents) || cents < 1 ||
      typeof tx.transactionId !== "string" || !peyLinkId.test(tx.transactionId) ||
      typeof tx.datePaid !== "number" || !Number.isFinite(tx.datePaid) || tx.datePaid <= 0 || tx.datePaid > 10_000_000_000) {
    return 422;
  }

  const { data: confirmed, error: confirmError } = await client.rpc("confirm_hosted_payment", {
    p_event: eventId,
    p_attempt: attempt.id,
    p_link: event.paymentLinkId,
    p_transaction: tx.transactionId,
    p_cents: cents,
    p_reference: typeof tx.metadata?.trackingKey === "string" && tx.metadata.trackingKey
      ? tx.metadata.trackingKey : tx.transactionId,
    p_paid_at: new Date(tx.datePaid * 1000).toISOString(),
  });
  return confirmError ? 503 : confirmed ? 204 : 422;
}
