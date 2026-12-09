import { Webhook } from "standardwebhooks";
import { db } from "../../../lib/server";
import { isToken } from "../../../lib/payment";

export async function POST(req: Request) {
  const secret = process.env.PEY_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const raw = await req.text();
  let event;
  try {
    event = new Webhook(secret).verify(raw, Object.fromEntries(req.headers)) as {
      type: string; amount: number; transactionId: string; bankAccountId: string; datePaid: number;
      numRef?: string; metadata?: {externalMetadata?: {attemptId?: string}; trackingKey?: string};
    };
  } catch {
    return new Response(null, {status:401});
  }
  if (event?.type !== "codi.pn.payment_received") return new Response(null, {status:204});
  const eventId = req.headers.get("webhook-id");
  const attempt = event.metadata?.externalMetadata?.attemptId;
  const cents = typeof event.amount === "number" && Number.isFinite(event.amount)
    ? Math.round(event.amount * 100)
    : NaN;
  if (!eventId || !attempt || !isToken(attempt) || !event.transactionId || !event.bankAccountId ||
      !Number.isSafeInteger(cents) || cents < 1 || cents > 100_000_000 ||
      !Number.isFinite(event.datePaid) || event.datePaid <= 0 || event.datePaid > 10_000_000_000) {
    return new Response(null, {status:400});
  }
  try {
    const {data, error} = await db().rpc("confirm_payment", {
      p_event: eventId, p_attempt: attempt, p_transaction: event.transactionId,
      p_account: event.bankAccountId, p_cents:cents, p_reference:event.metadata?.trackingKey || event.transactionId,
      p_paid_at:new Date(event.datePaid * 1000).toISOString()
    });
    return new Response(null, {status:error ? 503 : data ? 204 : 422});
  } catch {
    return new Response(null, {status:503});
  }
}
