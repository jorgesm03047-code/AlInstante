"use client";
import { PaymentReceipt } from "../payment-receipt";
import { useRouter } from "next/navigation";
import { useEffect,useRef,useState, type ReactNode } from "react";

export function Refresh() {
  const router = useRouter();
  useEffect(()=>{
    const timer=setInterval(()=>{if(document.visibilityState==="visible") router.refresh()},5000);
    return ()=>clearInterval(timer);
  },[router]);
  return null;
}
export function Share({url,whatsapp}:{url:string;whatsapp:string}) {
  const [notice,setNotice]=useState("");
  return <div className="share"><a href={whatsapp} className="button whatsapp-button" target="_blank" rel="noreferrer"><img src="/whatsapp.svg" width="21" height="21" alt="" />Enviar por WhatsApp</a>
    <button className="copy-link" type="button" onClick={async()=>{
      try { await navigator.clipboard.writeText(url); setNotice("Enlace copiado"); }
      catch { setNotice(url); }
    }}>Copiar enlace</button><span aria-live="polite">{notice}</span></div>;
}


const paymentLabels: Record<string, string> = {
  cancelled: "Cancelado",
  pending: "Pendiente de pago",
  waiting: "Esperando autorización del cliente",
  paid: "Pago confirmado",
  expired: "Solicitud vencida",
  failed: "No se pudo enviar la solicitud",
  unconfigured: "Falta vincular la cuenta de Pey",
};

export function ChargeDialog({ token, concept, amount, url, whatsapp, initialState, autoOpen = true, cancelAction }: {
  token: string; concept: string; amount: string; url: string; whatsapp: string; initialState: string; autoOpen?: boolean;
  cancelAction?: (form: FormData) => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [payment, setPayment] = useState(initialState);
  const [reference, setReference] = useState<string | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const [opened, setOpened] = useState(autoOpen);
  const [offline, setOffline] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (autoOpen) element?.showModal();
    return () => { /* React removes the dialog when this component unmounts. */ };
  }, [autoOpen]);

  useEffect(() => {
    if (!opened || payment === "paid" || payment === "cancelled") return;
    const controller = new AbortController();
    async function update() {
      try {
        const response = await fetch(`/api/pago/${token}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("No se pudo consultar");
        const result = await response.json();
        if (!controller.signal.aborted) {
          setPayment(previous => previous === "paid" ? previous : result.state);
          setReference(result.reference ?? null);
          setUncertain(Boolean(result.uncertain));
          setOffline(false);
        }
      } catch {
        if (!controller.signal.aborted) setOffline(true);
      }
    }
    void update();
    const timer = setInterval(() => { if (document.visibilityState === "visible") void update(); }, 3500);
    return () => { controller.abort(); clearInterval(timer); };
  }, [token, payment, opened]);

  const canCancel = Boolean(cancelAction) && ["pending", "failed", "expired", "unconfigured"].includes(payment);

  return <>{!autoOpen && <button className="copy-link detail-button" type="button" onClick={() => { setOpened(true); setConfirmCancel(false); dialog.current?.showModal(); }}>Ver detalle</button>}<dialog className="charge-dialog" ref={dialog} aria-labelledby="charge-dialog-title" onClose={() => { setOpened(false); setConfirmCancel(false); if (autoOpen) router.replace("/panel", { scroll: false }); }}>
    <div className="dialog-heading"><h2 id="charge-dialog-title">Detalle del cobro</h2><button className="dialog-close" type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar ventana">×</button></div>
    {payment === "paid" ? <PaymentReceipt concept={concept} amount={amount} reference={reference} /> : payment === "cancelled" ? null : <div className="link-ready">
      <span className="ready-symbol" aria-hidden="true"><img className="ready-half ready-half-top" src="/icon.png" width="64" height="58" alt="" /><img className="ready-half ready-half-bottom" src="/icon.png" width="64" height="58" alt="" /></span>
      <strong>Enlace de pago listo</strong>
    </div>}
    <p className="dialog-concept">{concept}</p>
    <strong className="dialog-amount">{amount} <small>MXN</small></strong>
    <p className={`dialog-status ${payment}`} role="status">{paymentLabels[payment] || "Consultando estado"}</p>
    {uncertain && payment === "waiting" && <p className="notice danger" role="status">Resultado incierto con Pey. Confirma el estado en Pey antes de liberar o crear otro cobro.</p>}
    {offline && <p className="form-hint" role="status">Sin conexión. Conservamos el último estado conocido.</p>}
    {payment !== "cancelled" && <>
      <label className="dialog-url">Enlace del cobro<input readOnly value={url} onFocus={event => event.target.select()} /></label>
      <a className="dialog-open-link" href={url} target="_blank" rel="noreferrer">Abrir página de pago ↗</a>
      <Share url={url} whatsapp={whatsapp} />
    </>}
    {canCancel && <div className="dialog-cancel">
      {!confirmCancel ? <button className="cancel-link" type="button" onClick={() => setConfirmCancel(true)}>Cancelar cobro</button> : <form action={cancelAction} className="cancel-confirm">
        <input type="hidden" name="token" value={token} />
        <p>¿Cancelar este cobro? El enlace dejará de aceptar pagos.</p>
        <div>
          <button type="submit" className="cancel-submit">Sí, cancelar</button>
          <button type="button" className="copy-link" onClick={() => setConfirmCancel(false)}>Volver</button>
        </div>
      </form>}
    </div>}
    <p className="dialog-hint">{payment === "cancelled" ? "Este cobro fue cancelado y ya no acepta solicitudes." : "Esta ventana se actualiza cuando se confirma el pago."}</p>
  </dialog></>;
}


type HistoryGroup = "all" | "pending" | "paid" | "issues";

export function PaymentHistory({ items }: { items: { id: string; state: string; content: ReactNode }[] }) {
  const [filter, setFilter] = useState<HistoryGroup>("all");
  const groups = items.map(item => item.state === "paid" ? "paid" : ["failed", "expired", "cancelled"].includes(item.state) ? "issues" : "pending");
  const options: { id: HistoryGroup; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "pending", label: "Pendientes" },
    { id: "paid", label: "Pagados" },
    { id: "issues", label: "Con incidencias" },
  ];
  const count = (group: HistoryGroup) => group === "all" ? items.length : groups.filter(value => value === group).length;
  return <div className="payment-history">
    <div className="payment-filters" role="group" aria-label="Filtrar cobros por estado">
      {options.map(option => <button key={option.id} type="button" aria-pressed={filter === option.id} onClick={() => setFilter(option.id)}>{option.label}<span>{count(option.id)}</span></button>)}
    </div>
    <p className="history-count" role="status">{count(filter)} {count(filter) === 1 ? "cobro" : "cobros"} · últimos {items.length}</p>
    {items.map((item, index) => <div key={item.id} hidden={filter !== "all" && groups[index] !== filter}>{item.content}</div>)}
    {count(filter) === 0 && <div className="empty"><strong>{items.length === 0 ? "Aún no hay cobros" : "No hay cobros en este grupo"}</strong><p>{items.length === 0 ? "Crea el primero para compartirlo por WhatsApp." : "Elige otro filtro para consultar los demás."}</p></div>}
  </div>;
}
