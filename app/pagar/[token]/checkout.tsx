"use client";
import Link from "next/link";
import { formatPaymentDate, PEY_TEST_LIMIT_MESSAGE } from "../../../lib/payment";
import { PaymentReceipt } from "../../payment-receipt";
import {useEffect,useState} from "react";
type State = {
  state: string;
  reference?: string | null;
  uncertain?: boolean;
  expiresAt?: string;
  awaitingConfirmation?: boolean;
  hostedCheckout?: boolean;
};

export default function Checkout({ token, initial, canUseQr }: {
  token: string;
  initial: State;
  canUseQr: boolean;
}) {
  const [payment,setPayment]=useState(initial);
  const [busy, setBusy] = useState<"push" | "qr" | null>(null);
  const [error,setError]=useState(false);
  const [qrError, setQrError] = useState(false);
  const [accepted,setAccepted]=useState(false);
  const [checking, setChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState("");
  const url=`/api/pago/${token}`;
  useEffect(()=>{
    if(payment.state==="paid" || payment.state==="cancelled" || busy) return;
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
        if (!observer.signal.aborted) setPayment(previous => previous.state === "paid" ? previous : next);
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
  },[url,payment.state,busy]);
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
      setPayment(previous => previous.state === "paid" ? previous : next);
      setCheckMessage(next.state === "waiting"
        ? "El pago sigue sin confirmación. Si lo rechazaste en tu banco, el estado puede seguir pendiente hasta que venza."
        : "Estado actualizado.");
    } catch {
      setCheckMessage("No se pudo consultar el estado. Intenta de nuevo.");
    } finally {
      setChecking(false);
    }
  }
  if(payment.state==="paid") return <PaymentReceipt reference={payment.reference} />;
  const canStart = !["waiting", "unconfigured", "cancelled", "test_limit"].includes(payment.state);
  const checkoutPath = `/pagar/${token}/continuar`;
  return <>
    <div role="status" className={payment.state === "pending" ? "" : "notice"}>
      {payment.state==="waiting" && !payment.uncertain && !payment.hostedCheckout && (
        payment.awaitingConfirmation
          ? <p>La hora límite pasó. Estamos comprobando si el banco confirmó el pago.</p>
          : <p>La solicitud se envió. El pago se confirma cuando tu banco lo autoriza. {payment.expiresAt && <>Vence el <time dateTime={payment.expiresAt}>{formatPaymentDate(payment.expiresAt)}</time>.</>}</p>
      )}
      {payment.state==="waiting" && payment.uncertain && <p>El envío quedó pendiente de confirmación. Revisa tu app bancaria antes de volver a intentar; para evitar cobros duplicados, este intento permanece bloqueado hasta confirmar su estado.</p>}
      {payment.state==="expired" && !payment.uncertain && <p>La solicitud venció. Puedes volver a intentarlo.</p>}
      {payment.state==="expired" && payment.uncertain && <p>No pudimos verificar con tu banco el intento anterior. Revisa tu app bancaria y vuelve a intentarlo en unos momentos.</p>}
      {payment.state==="cancelled" && <p>Este cobro fue cancelado por el comercio. Si todavía necesitas pagar, pídele un nuevo enlace.</p>}
      {payment.state==="unconfigured" && <p>Este comercio todavía está configurando el pago con CoDi. Pídele que te indique cómo pagar.</p>}
      {payment.state==="test_limit" && <p>{PEY_TEST_LIMIT_MESSAGE} Pide al comercio un enlace por ese importe.</p>}
      {payment.state==="failed" && <p>No pudimos enviar la solicitud. Revisa que tu número esté asociado a CoDi o pide ayuda al comercio.</p>}
    </div>
    {payment.state==="pending" && <p>Al tocar Pagar con CoDi, recibirás una notificación en el celular registrado. Desde que se envía, tienes una hora para autorizar el pago en la app de tu banco.</p>}
    {payment.hostedCheckout && (
      <section aria-label="Pago con CoDi en Pey" className="notice checkout-qr">
        <p><strong>Continúa tu pago con CoDi.</strong> Escanea este QR desde otro dispositivo o abre Pey en este celular.</p>
        <img src={`${url}/qr`} width={240} height={240} alt="Código QR que abre el pago CoDi en Pey" />
        <p><a href={checkoutPath} className="button">Abrir pago en Pey</a></p>
        <p>Cuando Pey confirme el pago, el ticket aparecerá aquí.</p>
      </section>
    )}
    {canStart && <>
      <label className="legal-consent">
        <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
        <span>
          Acepto los <Link href="/terminos" target="_blank" rel="noreferrer">Términos y Condiciones</Link> y el{" "}
          <Link href="/privacidad" target="_blank" rel="noreferrer">Aviso de Privacidad</Link> para continuar con este pago CoDi.
        </span>
      </label>
      <button className="button" onClick={() => pay("push")} disabled={Boolean(busy) || !accepted}>{busy === "push" ? "Enviando solicitud…" : "Pagar con CoDi"}</button>
    </>}
    {qrError && <p className="notice" role="status">El QR de pago no está disponible en este momento. Revisa el estado antes de intentar otro pago.</p>}
    {error && <p className="notice danger" role="alert">No pudimos confirmar el envío. Revisa tu app bancaria antes de intentarlo de nuevo.</p>}
    {!payment.hostedCheckout && ["waiting", "pending", "failed", "expired"].includes(payment.state) && (
      <details>
        <summary>No encuentro la solicitud o la rechacé</summary>
        <ol>
          <li>Abre tu app bancaria y busca en CoDi o en el historial de notificaciones del banco.</li>
          <li>Identifica el cobro por el importe y el concepto que aparecen arriba. Si no lo encuentras, confirma con el comercio que usó el celular asociado a tu CoDi.</li>
          {payment.state === "waiting" && <li>Si rechazaste la solicitud y aún aparece pendiente, espera a que venza para volver a intentar. Si tu banco ya la muestra pagada, consulta el estado aquí antes de intentar otro pago.</li>}
        </ol>
        {payment.state !== "pending" && (
          <button className="copy-link" type="button" onClick={checkStatus} disabled={checking || Boolean(busy)}>
            {checking ? "Consultando…" : "Consultar estado"}
          </button>
        )}
        {canUseQr && canStart && (
          <button className="button secondary" onClick={() => pay("qr")} type="button" disabled={Boolean(busy) || !accepted}>
            {busy === "qr" ? "Preparando QR…" : "Pagar con QR"}
          </button>
        )}
        <p className="form-hint" role="status">{checkMessage}</p>
      </details>
    )}
  </>;
}
