"use client";
import { formatPaymentDate } from "../../lib/payment";
import { PaymentReceipt } from "../payment-receipt";
import { useRouter } from "next/navigation";
import { useEffect,useId,useRef,useState, type ReactNode } from "react";

export function Refresh() {
  const router = useRouter();
  useEffect(()=>{
    const timer=setInterval(()=>{if(document.visibilityState==="visible") router.refresh()},5000);
    return ()=>clearInterval(timer);
  },[router]);
  return null;
}
export function Share({ url, whatsapp, cardUrl, concept }: { url: string; whatsapp: string; cardUrl?: string; concept?: string }) {
  const [notice, setNotice] = useState("");

  async function shareCard() {
    if (!cardUrl) return;
    try {
      const response = await fetch(cardUrl);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const filename = `cobro-alinstante.png`;
      const file = new File([blob], filename, { type: "image/png" });
      if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: concept ? `Cobro ALInstante · ${concept}` : "Cobro ALInstante",
          text: `Paga con CoDi: ${url}`,
        });
        setNotice("Tarjeta compartida");
        return;
      }
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(objectUrl);
      setNotice("Imagen descargada");
    } catch {
      setNotice("No se pudo generar la imagen");
    }
  }

  return (
    <div className="share">
      <a href={whatsapp} className="button whatsapp-button" target="_blank" rel="noreferrer">
        <img src="/whatsapp.svg" width="21" height="21" alt="" />
        Enviar por WhatsApp
      </a>
      <button
        className="copy-link"
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setNotice("Enlace copiado");
          } catch {
            setNotice(url);
          }
        }}
      >
        Copiar enlace
      </button>
      {cardUrl && (
        <button className="copy-link" type="button" onClick={shareCard}>
          Compartir imagen
        </button>
      )}
      <span aria-live="polite">{notice}</span>
    </div>
  );
}


const paymentLabels: Record<string, string> = {
  cancelled: "Cancelado",
  pending: "Pendiente de pago",
  waiting: "Enviado · sin confirmación bancaria",
  paid: "Pago confirmado",
  expired: "Solicitud vencida",
  failed: "No se pudo enviar la solicitud",
  unconfigured: "Falta vincular la cuenta de Pey",
};

export function ChargeDialog({ token, concept, amount, url, whatsapp, initialState, initialReference = null, autoOpen = true, cancelAction }: {
  token: string; concept: string; amount: string; url: string; whatsapp: string; initialState: string; autoOpen?: boolean;
  initialReference?: string | null;
  cancelAction?: (form: FormData) => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const router = useRouter();
  const [payment, setPayment] = useState(initialState);
  const [reference, setReference] = useState<string | null>(initialReference);
  const [uncertain, setUncertain] = useState(false);
  const [expiresAt, setExpiresAt] = useState<string>();
  const [hostedCheckout, setHostedCheckout] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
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
          setExpiresAt(result.expiresAt);
          setHostedCheckout(Boolean(result.hostedCheckout));
          setAwaitingConfirmation(Boolean(result.awaitingConfirmation));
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

  return <>{!autoOpen && <button className="copy-link detail-button" type="button" onClick={() => { setOpened(true); setConfirmCancel(false); dialog.current?.showModal(); }}>Ver detalle</button>}<dialog className="charge-dialog" ref={dialog} aria-labelledby={titleId} onClose={() => { setOpened(false); setConfirmCancel(false); if (autoOpen) router.replace("/panel", { scroll: false }); }}>
    <div className="dialog-heading"><h2 id={titleId}>Detalle del cobro</h2><button className="dialog-close" type="button" onClick={() => dialog.current?.close()} aria-label="Cerrar ventana">×</button></div>
    {payment === "paid" ? <PaymentReceipt concept={concept} amount={amount} reference={reference ?? initialReference} /> : payment === "cancelled" ? null : <div className="link-ready">
      <span className="ready-symbol" aria-hidden="true"><img className="ready-half ready-half-top" src="/icon.png" width="64" height="58" alt="" /><img className="ready-half ready-half-bottom" src="/icon.png" width="64" height="58" alt="" /></span>
      <strong>Enlace de pago listo</strong>
    </div>}
    <p className="dialog-concept">{concept}</p>
    <strong className="dialog-amount">{amount} <small>MXN</small></strong>
    <p className={`dialog-status ${payment}`} role="status">{paymentLabels[payment] || "Consultando estado"}</p>
    {payment === "waiting" && hostedCheckout && <p className="form-hint">Checkout CoDi de Pey abierto. El panel se actualiza al recibir la confirmación.</p>}
    {payment === "waiting" && expiresAt && !awaitingConfirmation && (
      <p className="form-hint">
        Vence el <time dateTime={expiresAt}>{formatPaymentDate(expiresAt)}</time>.
        Si el cliente rechaza la solicitud en su banco, puede seguir pendiente hasta el vencimiento.
      </p>
    )}
    {payment === "waiting" && awaitingConfirmation && (
      <p className="form-hint">La hora límite pasó. Estamos comprobando si el banco confirmó el pago.</p>
    )}
    {uncertain && payment === "waiting" && <p className="notice danger" role="status">Resultado incierto con Pey. Confirma el estado en Pey antes de liberar o crear otro cobro.</p>}
    {offline && <p className="form-hint" role="status">Sin conexión. Conservamos el último estado conocido.</p>}
    {!["cancelled", "expired", "paid"].includes(payment) && <>
      <div className="dialog-card-preview">
        <span className="dialog-card-label">Tarjeta para WhatsApp</span>
        <img src={`/api/pago/${token}/tarjeta`} alt={`Tarjeta de cobro ${concept} por ${amount} MXN`} width="360" height="360" loading="lazy" />
      </div>
      <label className="dialog-url">Enlace del cobro<input readOnly value={url} onFocus={event => event.target.select()} /></label>
      <a className="dialog-open-link" href={url} target="_blank" rel="noreferrer">Abrir página de pago ↗</a>
      <Share url={url} whatsapp={whatsapp} cardUrl={`/api/pago/${token}/tarjeta`} concept={concept} />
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
    <p className="dialog-hint">{payment === "cancelled" ? "Este cobro fue cancelado y ya no acepta solicitudes." : payment === "expired" ? "Esta solicitud venció y ya no se puede compartir." : "Esta ventana se actualiza cuando se confirma el pago."}</p>
  </dialog></>;
}


type HistoryGroup = "all" | "pending" | "waiting" | "paid" | "cancelled" | "issues";
type SortOrder = "recent" | "amount_desc" | "amount_asc";

export type HistoryItem = {
  id: string;
  state: string;
  concept: string;
  phone: string;
  cents: number;
  createdAt?: string;
  content: ReactNode;
};

function categorizeState(state: string): Exclude<HistoryGroup, "all"> {
  if (state === "paid") return "paid";
  if (state === "waiting") return "waiting";
  if (state === "cancelled") return "cancelled";
  if (state === "expired" || state === "failed") return "issues";
  return "pending";
}

export function PaymentHistory({ items }: { items: HistoryItem[] }) {
  const [filter, setFilter] = useState<HistoryGroup>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOrder>("recent");

  const normalizedQuery = query.trim().toLowerCase();
  const options: { id: HistoryGroup; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "pending", label: "Pendientes" },
    { id: "waiting", label: "Por autorizar" },
    { id: "paid", label: "Pagados" },
    { id: "cancelled", label: "Cancelados" },
    { id: "issues", label: "Vencidos / Error" },
  ];

  const categorized = items.map((item) => ({
    item,
    group: categorizeState(item.state),
  }));

  const count = (group: HistoryGroup) =>
    group === "all" ? items.length : categorized.filter((entry) => entry.group === group).length;

  const filtered = categorized
    .filter(({ item, group }) => {
      if (filter !== "all" && group !== filter) return false;
      if (!normalizedQuery) return true;
      return (
        item.concept.toLowerCase().includes(normalizedQuery) ||
        item.phone.includes(normalizedQuery)
      );
    })
    .sort((a, b) => {
      if (sort === "amount_desc") return b.item.cents - a.item.cents;
      if (sort === "amount_asc") return a.item.cents - b.item.cents;
      return 0;
    });

  const hasActiveFilter = filter !== "all" || normalizedQuery.length > 0 || sort !== "recent";

  return (
    <div className="payment-history">
      <div className="history-toolbar">
        <label className="history-search">
          <span className="sr-only">Buscar cobros por concepto o celular</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar concepto o últimos 4 dígitos…"
          />
        </label>
        <label className="history-sort">
          <span className="sr-only">Ordenar cobros</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}>
            <option value="recent">Más recientes</option>
            <option value="amount_desc">Mayor importe</option>
            <option value="amount_asc">Menor importe</option>
          </select>
        </label>
      </div>

      <div className="payment-filters" role="group" aria-label="Filtrar cobros por categoría">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`filter-pill ${option.id}`}
            aria-pressed={filter === option.id}
            onClick={() => setFilter(option.id)}
          >
            {option.label}
            <span>{count(option.id)}</span>
          </button>
        ))}
      </div>

      <div className="history-meta">
        <p className="history-count" role="status">
          {filtered.length} {filtered.length === 1 ? "cobro" : "cobros"} · últimos {items.length}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            className="copy-link clear-filters"
            onClick={() => {
              setFilter("all");
              setQuery("");
              setSort("recent");
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="history-list">
        {filtered.map(({ item }) => (
          <div key={item.id} className="history-entry">
            {item.content}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty">
          <strong>
            {items.length === 0
              ? "Aún no hay cobros"
              : normalizedQuery
                ? "Sin coincidencias para tu búsqueda"
                : "No hay cobros en esta categoría"}
          </strong>
          <p>
            {items.length === 0
              ? "Crea el primero para compartirlo por WhatsApp."
              : "Prueba con otra categoría o limpia los filtros."}
          </p>
        </div>
      )}
    </div>
  );
}
