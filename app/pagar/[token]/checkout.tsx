"use client";
import {useEffect,useState} from "react";
type State = {state:string;reference?:string|null;uncertain?:boolean};
export default function Checkout({token,initial}:{token:string;initial:State}) {
  const [payment,setPayment]=useState(initial);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const url=`/api/pago/${token}`;
  useEffect(()=>{
    if(payment.state==="paid" || busy) return;
    const timer=setInterval(async()=>{
      try {const r=await fetch(url,{cache:"no-store"}); if(r.ok) {const next=await r.json(); setPayment(previous=>previous.state==="unconfigured" && next.state==="pending" ? previous : next);}}
      catch { /* A missing response does not change payment status. */ }
    },3500);
    return ()=>clearInterval(timer);
  },[url,payment.state,busy]);
  async function pay(){
    if(busy) return;
    setBusy(true); setError(false);
    try {const r=await fetch(url,{method:"POST"}); if(!r.ok) throw new Error(); setPayment(await r.json());}
    catch{setError(true);}
    finally{setBusy(false);}
  }
  if(payment.state==="paid") return <div role="status" className="confirmation"><strong>Pago confirmado</strong>{payment.reference && <p>Referencia {payment.reference}</p>}</div>;
  return <>
    <div role="status">{payment.state==="waiting" && <p>Revisa la notificación de tu banco. Esta página se actualizará al confirmarse el pago.</p>}
    {payment.state==="expired" && <p>La solicitud venció. Puedes volver a intentarlo.</p>}
    {payment.state==="unconfigured" && <p>Este comercio todavía está configurando el pago con CoDi. Pídele que te indique cómo pagar.</p>}
    {payment.state==="failed" && <p>No pudimos enviar la solicitud. Revisa que tu número esté asociado a CoDi o pide ayuda al comercio.</p>}</div>
    {payment.state!=="waiting" && payment.state!=="unconfigured" && <button onClick={pay} disabled={busy}>{busy ? "Solicitando pago…" : "Pagar con CoDi"}</button>}
    {error && <p role="alert">No se pudo consultar el resultado. El estado se actualizará al recuperar la conexión.</p>}
    <details><summary>No encuentro la solicitud</summary><p>Abre la app de tu banco y revisa si tienes una solicitud CoDi pendiente. Si no aparece, confirma con el comercio que usó el celular asociado a tu cuenta CoDi.</p></details>
  </>;
}
