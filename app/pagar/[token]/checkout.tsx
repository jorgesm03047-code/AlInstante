"use client";
import Link from "next/link";
import { formatPaymentDate, PEY_TEST_LIMIT_MESSAGE } from "../../../lib/payment";
import { PaymentReceipt } from "../../payment-receipt";
import {useEffect,useState} from "react";
type State = {state:string;reference?:string|null;uncertain?:boolean;expiresAt?:string;awaitingConfirmation?:boolean};
export default function Checkout({token,initial}:{token:string;initial:State}) {
  const [payment,setPayment]=useState(initial);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const [accepted,setAccepted]=useState(false);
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
  async function pay(){
    if(busy || !accepted) return;
    setBusy(true); setError(false);
    try {
      const r=await fetch(url,{method:"POST"});
      const data = await r.json().catch(() => null);
      if(!r.ok) {
        if (data?.state) setPayment(data);
        if (data?.state === "test_limit") return;
        throw new Error();
      }
      setPayment(data);
    }
    catch{setError(true);}
    finally{setBusy(false);}
  }
  if(payment.state==="paid") return <PaymentReceipt reference={payment.reference} />;
  return <>
    <div role="status" className={payment.state === "pending" ? "" : "notice"}>
      {payment.state==="waiting" && !payment.uncertain && (
        payment.awaitingConfirmation
          ? <p>La hora límite pasó. Estamos comprobando si el banco confirmó el pago.</p>
          : <p>Revisa la notificación de tu banco. {payment.expiresAt && <>Vence el <time dateTime={payment.expiresAt}>{formatPaymentDate(payment.expiresAt)}</time>.</>}</p>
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
    {!["waiting", "unconfigured", "cancelled", "test_limit"].includes(payment.state) && <>
      <label className="legal-consent">
        <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
        <span>
          Acepto los <Link href="/terminos" target="_blank" rel="noreferrer">Términos y Condiciones</Link> y el{" "}
          <Link href="/privacidad" target="_blank" rel="noreferrer">Aviso de Privacidad</Link> para continuar con este pago CoDi.
        </span>
      </label>
      <button className="button" onClick={pay} disabled={busy || !accepted}>{busy ? "Enviando solicitud…" : "Pagar con CoDi"}</button>
    </>}
    {error && <p className="notice danger" role="alert">No pudimos confirmar el envío. Revisa tu app bancaria antes de intentarlo de nuevo.</p>}
    {payment.state!=="cancelled" && <details><summary>No encuentro la solicitud</summary><p>Abre la app de tu banco y revisa si tienes una solicitud CoDi pendiente. Si no aparece, confirma con el comercio que usó el celular asociado a tu cuenta CoDi.</p></details>}
  </>;
}
