import { attemptSnapshot, charge, checkoutState, db, env, hostedCheckoutEnabled, isPeyTestAccount, receiverReady } from "../../../../lib/server";
import { CODI_CONFIRMATION_GRACE_MS, CODI_EXPIRATION_SECONDS, isToken, PEY_TEST_CENTS } from "../../../../lib/payment";

import { getHostedCheckout, hostedCheckoutUrl, isSingleCodiCheckout } from "../../../../lib/pey-hosted";

type Context = { params: Promise<{token: string}> };

export async function GET(_req: Request, context: Context) {
  const { token } = await context.params;
  if (!isToken(token)) return Response.json({}, { status: 404 });
  try {
    const c = await charge(token);
    if (!c) return Response.json({}, { status: 404 });
    const snapshot = await attemptSnapshot(c.id, c.paid_at, c.cancelled_at);
    const { hostedLinkId, ...publicSnapshot } = snapshot;
    return Response.json(
      {
        ...publicSnapshot,
        hostedCheckout: Boolean(hostedCheckoutUrl(hostedLinkId)),
        state: checkoutState(snapshot.state, c.merchants, c.cents),
        reference: c.reference,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json({}, { status: 503 });
  }
}

export async function POST(_req: Request, context: Context) {
  const { token } = await context.params;
  if (!isToken(token)) return Response.json({}, { status: 404 });
  let c;
  let key: string | undefined;
  try {
    const origin = new URL(env("APP_ORIGIN")).origin;
    if (_req.headers.get("origin") !== origin) {
      return Response.json({}, { status: 403 });
    }
    c = await charge(token, true);
    if (c && receiverReady(c.merchants) && !c.paid_at && !c.cancelled_at) key = env("PEY_API_KEY");
  } catch {
    return Response.json({}, { status: 503 });
  }
  if (!c) return Response.json({}, { status: 404 });
  if (c.paid_at) return Response.json({ state: "paid", reference: c.reference }, { headers: { "Cache-Control": "no-store" } });
  if (c.cancelled_at) return Response.json({ state: "cancelled", reference: null }, { headers: { "Cache-Control": "no-store" } });
  const receiver = Array.isArray(c.merchants) ? c.merchants[0] : c.merchants;
  if (!receiver?.pey_account_id) return Response.json({state:"unconfigured"});
  if (!key || !("phone" in c) || typeof c.phone !== "string" || !/^\d{10}$/.test(c.phone)) {
    return Response.json({}, { status: 503 });
  }
  if (isPeyTestAccount(receiver.pey_account_id) && c.cents !== PEY_TEST_CENTS) {
    return Response.json({ state: "test_limit" }, { status: 422 });
  }
  const wantsHosted = new URL(_req.url).searchParams.get("method") === "qr";
  if (wantsHosted && !hostedCheckoutEnabled(c.merchants)) {
    return Response.json({ code: "qr_unavailable" }, { status: 409 });
  }
  const client = db();
  // Check for a late confirmation before releasing an expired attempt.
  const { data: prior, error: lookupError } = await client.from("attempts")
    .select("id,pey_id,bank_account_id,expires_at,hosted").eq("charge_id",c.id).eq("state","waiting").maybeSingle();
  if (lookupError) return Response.json({}, {status:503});
  if (prior?.hosted) return GET(_req, context);
  let checked: string | null = null;
  if (prior && Date.parse(prior.expires_at) + CODI_CONFIRMATION_GRACE_MS <= Date.now()) {
    try {
      if (!prior.pey_id) throw new Error("Sin identificador de Pey");
      const response = await fetch(`https://api.pey.mx/transaction/${encodeURIComponent(prior.pey_id)}`, {
        headers: {Authorization: `Bearer ${key}`}, signal: AbortSignal.timeout(10_000)
      });
      if (!response.ok) throw new Error("No se pudo verificar el intento anterior");
      const transaction = await response.json();
      if (transaction.id !== prior.pey_id || transaction.payableType !== "API_CODI_PN" ||
          transaction.currency !== "MXN" || Math.round(transaction.amount * 100) !== c.cents)
        throw new Error("Transacción inesperada");
      if (transaction.status === "PAID") {
        if (typeof transaction.datePaid !== "number" || !Number.isFinite(transaction.datePaid) || transaction.datePaid <= 0)
          throw new Error("Fecha de pago inválida");
        const {data, error} = await client.rpc("confirm_payment", {
          p_event: `lookup:${prior.pey_id}`, p_attempt:prior.id, p_transaction:prior.pey_id,
          p_account:prior.bank_account_id,p_cents:c.cents,
          p_reference:transaction.metadata?.trackingKey || prior.pey_id,
          p_paid_at:new Date(transaction.datePaid * 1000).toISOString()
        });
        if (error || !data) throw new Error("No se pudo reconciliar el pago");
        return GET(_req,context);
      }
      if (transaction.status !== "PENDING") throw new Error("Estado no reconocido");
      checked = prior.id;
    } catch {
      return Response.json({state:"expired",uncertain:true}, {status:503});
    }
  }
  const claim = wantsHosted
    ? await client.rpc("claim_hosted_payment", { p_token: token, p_checked: checked, p_account: receiver.pey_account_id })
    : await client.rpc("claim_payment", { p_token: token, p_checked: checked });
  const { data: a, error } = claim;
  if (error) return Response.json({}, {status: 503});
  if (!a?.id) return GET(_req, context);
  // Check the account reserved by the database even if it changed since the initial read.
  if (isPeyTestAccount(a.bank_account_id) && c.cents !== PEY_TEST_CENTS) {
    const { error: releaseError } = await client.from("attempts")
      .update({ state: "failed" }).eq("id", a.id).eq("state", "sending");
    if (releaseError) return Response.json({}, { status: 503 });
    return Response.json({ state: "test_limit" }, { status: 422 });
  }
  if (wantsHosted) {
    try {
      const returnUrl = new URL(`/pagar/${token}`, env("APP_ORIGIN")).href;
      const response = await fetch("https://api.pey.mx/payment-link/create", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: c.cents / 100,
          successUrl: returnUrl,
          backUrl: returnUrl,
          hasTip: false,
          isMultiplePayments: false,
          clientReferenceId: a.id,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if ([400, 401, 403, 429].includes(response.status)) {
        const { error: releaseError } = await client.from("attempts")
          .update({ state: "failed" }).eq("id", a.id).eq("state", "sending");
        if (releaseError) throw releaseError;
        return Response.json({ code: "qr_unavailable" }, { status: 503 });
      }
      if (!response.ok) throw new Error("Resultado incierto");
      const result = await response.json();
      const expectedUrl = hostedCheckoutUrl(result.id);
      if (!expectedUrl || result.url !== expectedUrl) throw new Error("Respuesta inesperada de Pey");
      const link = await getHostedCheckout(result.id, key);
      if (!isSingleCodiCheckout(link) || link.clientReferenceId !== a.id ||
          link.status !== "PENDING" || typeof link.amount !== "number" || Math.round(link.amount * 100) !== c.cents) {
        // The checkout URL has not been shared, so the buyer cannot pay it.
        const { error: releaseError } = await client.from("attempts")
          .update({ state: "failed" }).eq("id", a.id).eq("state", "sending");
        if (releaseError) throw releaseError;
        return Response.json({ code: "qr_unavailable" }, { status: 409 });
      }
      const { error: saveError } = await client.from("attempts")
        .update({ state: "waiting", hosted_link_id: result.id }).eq("id", a.id).eq("state", "sending");
      if (saveError) throw saveError;
      return GET(_req, context);
    } catch {
      return Response.json({ state: "waiting", uncertain: true });
    }
  }
  try {
    const response = await fetch("https://api.pey.mx/codi/pn", {
      method: "POST",
      headers: {Authorization: `Bearer ${key}`, "Content-Type":"application/json"},
      body: JSON.stringify({ amount: c.cents / 100, phoneNumber: c.phone, concept: c.concept,
        expiration: CODI_EXPIRATION_SECONDS, bankAccountId: a.bank_account_id, metadata: { attemptId: a.id } }),
      signal: AbortSignal.timeout(10_000),
    });
    if ([400,401,403,429].includes(response.status)) {
      const { error: saveError } = await client.from("attempts").update({state:"failed"}).eq("id",a.id).eq("state","sending");
      if (saveError) throw saveError;
      return Response.json({state:"failed"});
    }
    if (!response.ok) throw new Error("Resultado incierto");
    const payload = await response.json();
    if (typeof payload.transactionId !== "string" || !payload.transactionId) throw new Error("Sin referencia");
    const { error: saveError } = await client.from("attempts").update({
      state: "waiting", pey_id: payload.transactionId, expires_at: new Date(Date.now() + CODI_EXPIRATION_SECONDS * 1000).toISOString()
    }).eq("id", a.id).eq("state","sending");
    if (saveError) throw saveError;
  } catch {
    // Retain the claim when we cannot prove that Pey rejected the request.
    return Response.json({state:"waiting", uncertain:true});
  }
  return GET(_req, context);
}
