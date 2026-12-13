import { Webhook } from "standardwebhooks";
import { db } from "../../../lib/server";
import { isToken } from "../../../lib/payment";
import { confirmHostedEvent } from "../../../lib/pey-hosted";

const maxWebhookBytes = 64 * 1024;

async function readWebhookBody(req: Request) {
  if (Number(req.headers.get("content-length")) > maxWebhookBytes || !req.body) return null;

  const reader = req.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let raw = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return raw + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxWebhookBytes) {
        await reader.cancel();
        return null;
      }
      raw += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(req: Request) {
  const secret = process.env.PEY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  if (!req.headers.has("webhook-id") || !req.headers.has("webhook-signature") ||
      !req.headers.has("webhook-timestamp")) return new Response(null, { status: 401 });
  let raw: string | null;
  try {
    raw = await readWebhookBody(req);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (raw === null) return new Response(null, { status: 413 });
  let event;
  try {
    event = new Webhook(secret).verify(raw, Object.fromEntries(req.headers)) as {
      type: string; status?: unknown; paymentLinkId?: unknown; amount: number; transactionId: string; bankAccountId: string; datePaid: number;
      numRef?: string; metadata?: {externalMetadata?: {attemptId?: string}; trackingKey?: string};
    };
  } catch {
    return new Response(null, {status:401});
  }
  const eventId = req.headers.get("webhook-id");
  if (event?.type === "payment_link.status_updated" && eventId) {
    try {
      return new Response(null, { status: await confirmHostedEvent(event, eventId) });
    } catch {
      return new Response(null, { status: 503 });
    }
  }
  if (event?.type !== "codi.pn.payment_received") return new Response(null, {status:204});
  const attempt = event.metadata?.externalMetadata?.attemptId;
  const cents = typeof event.amount === "number" && Number.isFinite(event.amount)
    ? Math.round(event.amount * 100)
    : NaN;
  if (!eventId || typeof attempt !== "string" || !isToken(attempt) ||
      typeof event.transactionId !== "string" || !event.transactionId ||
      typeof event.bankAccountId !== "string" || !event.bankAccountId ||
      !Number.isSafeInteger(cents) || cents < 1 || cents > 100_000_000 ||
      !Number.isFinite(event.datePaid) || event.datePaid <= 0 || event.datePaid > 10_000_000_000) {
    return new Response(null, {status:400});
  }
  try {
    const {data, error} = await db().rpc("confirm_payment", {
      p_event: eventId, p_attempt: attempt, p_transaction: event.transactionId,
      p_account: event.bankAccountId, p_cents:cents, p_reference: typeof event.metadata?.trackingKey === "string" && event.metadata.trackingKey
        ? event.metadata.trackingKey : event.transactionId,
      p_paid_at:new Date(event.datePaid * 1000).toISOString()
    });
    return new Response(null, {status:error ? 503 : data ? 204 : 422});
  } catch {
    return new Response(null, {status:503});
  }
}
