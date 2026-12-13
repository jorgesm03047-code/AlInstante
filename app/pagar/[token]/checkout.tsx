"use client";
import Link from "next/link";
import { formatPaymentDate, PEY_TEST_LIMIT_MESSAGE } from "../../../lib/payment";
import { PaymentReceipt } from "../../payment-receipt";
import { useEffect, useState } from "react";

type State = {
  state: string;
  reference?: string | null;
  uncertain?: boolean;
  expiresAt?: string;
  awaitingConfirmation?: boolean;
  hostedCheckout?: boolean;
};

export default function Checkout({
  token,
  initial,
  canUseQr,
}: {
  token: string;
  initial: State;
  canUseQr: boolean;
}) {
  const [payment, setPayment] = useState(initial);
  const [busy, setBusy] = useState<"push" | "qr" | null>(null);
  const [error, setError] = useState(false);
  const [qrError, setQrError] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState("");
  const url = `/api/pago/${token}`;

  useEffect(() => {
    if (payment.state === "paid" || payment.state === "cancelled" || busy) return;
    const observer = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inFlight = false;
    async function refresh() {
      if (inFlight || observer.signal.aborted || document.hidden) return;
      inFlight = true;
      clearTimeout(timer);
      try {
        const response = await fetch(url, { cache: "no-store", signal: observer.signal });
        if (!response.ok) return;
        const next: State = await response.json();
        if (!observer.signal.aborted) setPayment((previous) => (previous.state === "paid" ? previous : next));
      } catch {
        // A missing response does not change payment status.
      } finally {
        inFlight = false;
        if (!observer.signal.aborted && !document.hidden) timer = setTimeout(refresh, 3500);
      }
    }
    document.addEventListener("visibilitychange", refresh);
    timer = setTimeout(refresh, 3500);
    return () => {
      observer.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [url, payment.state, busy]);

  async function pay(method: "push" | "qr") {
    if (busy || !accepted) return;
    setBusy(method);
    setError(false);
    setQrError(false);
    try {
      const requestUrl = method === "qr" ? `${url}?method=qr` : url;
      const response = await fetch(requestUrl, { method: "POST" });
      const data = await response.json().catch(() => null);
      if (data?.state) setPayment(data);
      if (!response.ok && data?.state !== "test_limit") throw new Error("No se pudo iniciar el pago");
    } catch {
      if (method === "qr") setQrError(true);
      else setError(true);
    } finally {
      setBusy(null);
    }
  }

  async function checkStatus() {
    if (checking || busy) return;
    setChecking(true);
    setCheckMessage("");
    try {
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw new Error("No se pudo consultar");
      const next: State = await response.json();
      setPayment((previous) => (previous.state === "paid" ? previous : next));
      setCheckMessage(next.state === "waiting" ? "Aún sin confirmación del banco." : "Estado actualizado.");
    } catch {
      setCheckMessage("No se pudo actualizar. Intenta de nuevo.");
    } finally {
      setChecking(false);
    }
  }

  if (payment.state === "paid") return <PaymentReceipt reference={payment.reference} />;

  const canStart = !["waiting", "unconfigured", "cancelled", "test_limit"].includes(payment.state);
  const isWaiting = payment.state === "waiting";
  const checkoutPath = `/pagar/${token}/continuar`;

  return (
    <div className="checkout-flow">
      {(canStart || isWaiting) && (
        <ol className="checkout-steps" aria-label="Pasos del pago">
          <li className={isWaiting ? "done" : "current"}>
            <span>1</span> Inicia tu pago
          </li>
          <li className={isWaiting ? "current" : ""}>
            <span>2</span> Autoriza en tu banco
          </li>
        </ol>
      )}

      {payment.state === "waiting" && !payment.uncertain && !payment.hostedCheckout && (
        <div role="status" className="checkout-status waiting">
          <div className="checkout-status-head">
            <span className="status-pulse" aria-hidden="true" />
            <strong>{payment.awaitingConfirmation ? "Verificando confirmación…" : "Abre tu app bancaria"}</strong>
          </div>
          <p>
            {payment.awaitingConfirmation
              ? "Estamos confirmando si tu banco autorizó el pago."
              : "Te enviamos la solicitud CoDi. Autorízala en tu banco y tu comprobante aparecerá aquí."}
          </p>
          {payment.expiresAt && !payment.awaitingConfirmation && (
            <small>
              Vence: <time dateTime={payment.expiresAt}>{formatPaymentDate(payment.expiresAt)}</time>
            </small>
          )}
          <button
            className="button secondary checkout-refresh"
            type="button"
            onClick={checkStatus}
            disabled={checking || Boolean(busy)}
          >
            {checking ? "Actualizando…" : "Ya pagué · Actualizar estado"}
          </button>
          {checkMessage && (
            <p className="form-hint" role="status">
              {checkMessage}
            </p>
          )}
        </div>
      )}

      {payment.state === "waiting" && payment.uncertain && (
        <div role="status" className="notice">
          <strong>Confirmación pendiente.</strong> Revisa tu app bancaria antes de volver a intentar para evitar cobros
          duplicados.
        </div>
      )}

      {payment.state === "expired" && (
        <div role="status" className="notice">
          {payment.uncertain
            ? "No pudimos verificar el intento anterior. Revisa tu banco y vuelve a intentar."
            : "La solicitud venció. Puedes generar una nueva."}
        </div>
      )}

      {payment.state === "cancelled" && (
        <div role="status" className="notice">
          Este cobro fue cancelado por el comercio.
        </div>
      )}

      {payment.state === "unconfigured" && (
        <div role="status" className="notice">
          Este comercio aún está activando CoDi. Pídele otra forma de pago.
        </div>
      )}

      {payment.state === "test_limit" && (
        <div role="status" className="notice">
          {PEY_TEST_LIMIT_MESSAGE}
        </div>
      )}

      {payment.state === "failed" && (
        <div role="status" className="notice danger">
          No pudimos enviar la solicitud. Confirma que tu celular esté registrado en CoDi.
        </div>
      )}

      {payment.hostedCheckout && (
        <section aria-label="Pago con CoDi en Pey" className="notice checkout-qr">
          <strong>Paga con código QR en Pey</strong>
          <img src={`${url}/qr`} width={220} height={220} alt="Código QR que abre el pago CoDi en Pey" />
          <a href={checkoutPath} className="button full">
            Abrir pago en Pey
          </a>
          <small>Tu comprobante aparecerá aquí al confirmarse.</small>
        </section>
      )}

      {canStart && (
        <div className="checkout-actions">
          {payment.state === "pending" && (
            <p className="checkout-short-hint">Recibirás una notificación CoDi en tu app bancaria.</p>
          )}
          <label className="legal-consent checkout-consent">
            <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
            <span>
              Acepto{" "}
              <Link href="/terminos" target="_blank" rel="noreferrer">
                Términos
              </Link>{" "}
              y{" "}
              <Link href="/privacidad" target="_blank" rel="noreferrer">
                Privacidad
              </Link>
              .
            </span>
          </label>
          <button
            className="button full"
            type="button"
            onClick={() => pay("push")}
            disabled={Boolean(busy) || !accepted}
          >
            {busy === "push" ? "Enviando a tu banco…" : "Pagar con CoDi"}
          </button>
          {canUseQr && (
            <button
              className="button secondary full"
              type="button"
              onClick={() => pay("qr")}
              disabled={Boolean(busy) || !accepted}
            >
              {busy === "qr" ? "Preparando QR…" : "Pagar con código QR"}
            </button>
          )}
        </div>
      )}

      {qrError && (
        <p className="notice" role="status">
          El QR no está disponible ahora. Intenta con Pagar con CoDi.
        </p>
      )}
      {error && (
        <p className="notice danger" role="alert">
          No se confirmó el envío. Revisa tu app bancaria antes de reintentar.
        </p>
      )}

      {!payment.hostedCheckout && ["waiting", "failed", "expired"].includes(payment.state) && (
        <details className="checkout-help">
          <summary>¿No te llegó la solicitud?</summary>
          <ul>
            <li>Entra a tu app bancaria → sección CoDi o notificaciones pendientes.</li>
            <li>Confirma con el comercio que usó el celular ligado a tu cuenta CoDi.</li>
          </ul>
        </details>
      )}
    </div>
  );
}
