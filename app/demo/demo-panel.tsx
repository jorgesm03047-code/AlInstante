"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  createDemoChargeInput,
  DEMO_MERCHANT_NAME,
  DEMO_STORAGE_KEY,
  loadDemoCharges,
  resetDemoCharges,
  saveDemoCharges,
  transitionDemoCharge,
  type DemoCharge,
  type DemoState,
} from "../../lib/demo";
import { money } from "../../lib/payment";
import { PaymentReceipt } from "../payment-receipt";
import { PaymentHistory, Share } from "../panel/tools";

const stateLabels: Record<DemoState, string> = {
  paid: "Pagado",
  waiting: "Por autorizar",
  pending: "Pendiente",
  expired: "Vencido",
  failed: "Error",
  cancelled: "Cancelado",
};

const dialogLabels: Record<DemoState, string> = {
  cancelled: "Cancelado",
  pending: "Pendiente de pago",
  waiting: "Esperando autorización del cliente",
  paid: "Pago confirmado",
  expired: "Solicitud vencida",
  failed: "No se pudo enviar la solicitud",
};

function DemoChargeDialog({
  charge,
  url,
  whatsapp,
  autoOpen,
  onTransition,
  onCloseFresh,
}: {
  charge: DemoCharge;
  url: string;
  whatsapp: string;
  autoOpen: boolean;
  onTransition: (token: string, nextState: DemoState) => void;
  onCloseFresh: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (autoOpen && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [autoOpen]);

  const canCancel = ["pending", "failed", "expired"].includes(charge.state);

  return (
    <>
      {!autoOpen && (
        <button
          className="copy-link detail-button"
          type="button"
          onClick={() => {
            setConfirmCancel(false);
            dialog.current?.showModal();
          }}
        >
          Ver detalle
        </button>
      )}
      <dialog
        className="charge-dialog"
        ref={dialog}
        aria-labelledby={`demo-dialog-${charge.id}`}
        onClose={() => {
          setConfirmCancel(false);
          if (autoOpen) onCloseFresh();
        }}
      >
        <div className="dialog-heading">
          <h2 id={`demo-dialog-${charge.id}`}>Detalle del cobro (Demo)</h2>
          <button
            className="dialog-close"
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Cerrar ventana"
          >
            ×
          </button>
        </div>

        {charge.state === "paid" ? (
          <PaymentReceipt concept={charge.concept} amount={money(charge.cents)} reference={charge.reference} />
        ) : charge.state === "cancelled" ? null : (
          <div className="link-ready">
            <span className="ready-symbol" aria-hidden="true">
              <img className="ready-half ready-half-top" src="/icon.png" width="64" height="58" alt="" />
              <img className="ready-half ready-half-bottom" src="/icon.png" width="64" height="58" alt="" />
            </span>
            <strong>Enlace de pago listo</strong>
          </div>
        )}

        <p className="dialog-concept">{charge.concept}</p>
        <strong className="dialog-amount">
          {money(charge.cents)} <small>MXN</small>
        </strong>
        <p className={`dialog-status ${charge.state}`} role="status">
          {dialogLabels[charge.state]}
        </p>

        {!["cancelled", "expired", "paid"].includes(charge.state) && (
          <>
            <div className="dialog-card-preview">
              <span className="dialog-card-label">Tarjeta para WhatsApp</span>
              <img
                src={`/api/tarjeta?m=${encodeURIComponent(charge.merchantName)}&a=${encodeURIComponent(money(charge.cents))}&c=${encodeURIComponent(charge.concept)}${charge.state === "paid" ? "&paid=1" : ""}`}
                alt={`Tarjeta demo ${charge.concept} por ${money(charge.cents)} MXN`}
                width="360"
                height="360"
                loading="lazy"
              />
            </div>
            <label className="dialog-url">
              Enlace del cobro simulado
              <input readOnly value={url} onFocus={(event) => event.target.select()} />
            </label>
            <a className="dialog-open-link" href={url} target="_blank" rel="noreferrer">
              Abrir página de pago demo ↗
            </a>
            <Share
              url={url}
              whatsapp={whatsapp}
              cardUrl={`/api/tarjeta?m=${encodeURIComponent(charge.merchantName)}&a=${encodeURIComponent(money(charge.cents))}&c=${encodeURIComponent(charge.concept)}${charge.state === "paid" ? "&paid=1" : ""}`}
              concept={charge.concept}
            />
          </>
        )}

        {charge.state !== "paid" && charge.state !== "cancelled" && (
          <div className="demo-simulator">
            <p className="demo-simulator-title">Simular respuesta bancaria (sin llamar a Pey)</p>
            <div className="demo-simulator-actions">
              {charge.state !== "waiting" && (
                <button type="button" className="demo-action" onClick={() => onTransition(charge.token, "waiting")}>
                  Enviar solicitud
                </button>
              )}
              <button type="button" className="demo-action primary" onClick={() => onTransition(charge.token, "paid")}>
                Confirmar pago
              </button>
              <button type="button" className="demo-action" onClick={() => onTransition(charge.token, "expired")}>
                Vencer
              </button>
              <button type="button" className="demo-action" onClick={() => onTransition(charge.token, "failed")}>
                Fallar envío
              </button>
            </div>
          </div>
        )}

        {canCancel && (
          <div className="dialog-cancel">
            {!confirmCancel ? (
              <button className="cancel-link" type="button" onClick={() => setConfirmCancel(true)}>
                Cancelar cobro
              </button>
            ) : (
              <div className="cancel-confirm">
                <p>¿Cancelar este cobro simulado? El enlace dejará de aceptar pagos.</p>
                <div>
                  <button
                    type="button"
                    className="cancel-submit"
                    onClick={() => {
                      onTransition(charge.token, "cancelled");
                      setConfirmCancel(false);
                    }}
                  >
                    Sí, cancelar
                  </button>
                  <button type="button" className="copy-link" onClick={() => setConfirmCancel(false)}>
                    Volver
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="dialog-hint">
          {charge.state === "cancelled"
            ? "Este cobro fue cancelado y ya no acepta solicitudes."
            : charge.state === "expired"
              ? "Esta solicitud venció y ya no se puede compartir."
              : "Los cambios hechos en la página de pago demo se reflejan aquí automáticamente."}
        </p>
      </dialog>
    </>
  );
}

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso)
  );

const quickPresets = [
  { label: "Cuenta Mesa 7 · $385", amount: "385.00", concept: "Cuenta Mesa 7", phone: "5512345678" },
  { label: "Para llevar · $190", amount: "190.00", concept: "Pedido para llevar", phone: "5587654321" },
  { label: "Café y postre · $145", amount: "145.00", concept: "Café y postre", phone: "5544332211" },
];

export default function DemoPanel() {
  const [charges, setCharges] = useState<DemoCharge[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [freshToken, setFreshToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [conceptInput, setConceptInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    setCharges(loadDemoCharges());
    setHydrated(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key === DEMO_STORAGE_KEY) {
        setCharges(loadDemoCharges());
      }
    };
    window.addEventListener("storage", onStorage);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        setCharges(loadDemoCharges());
      }
    }, 1500);

    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(timer);
    };
  }, []);

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const created = createDemoChargeInput(amountInput, conceptInput, phoneInput);
    if (!created) {
      setError("Revisa el celular (10 dígitos), el concepto y el importe.");
      return;
    }
    const next = [created, ...charges].slice(0, 30);
    setCharges(next);
    saveDemoCharges(next);
    setFreshToken(created.token);
    setError(null);
    setAmountInput("");
    setConceptInput("");
    setPhoneInput("");
  }

  function applyPreset(preset: (typeof quickPresets)[number]) {
    setAmountInput(preset.amount);
    setConceptInput(preset.concept);
    setPhoneInput(preset.phone);
    setError(null);
  }

  function handleTransition(token: string, nextState: DemoState) {
    const result = transitionDemoCharge(charges, token, nextState);
    if (result.error === "in_progress") {
      setError("No se puede cancelar un cobro con una solicitud en curso.");
      return;
    }
    setError(null);
    setCharges(result.charges);
    saveDemoCharges(result.charges);
  }

  function handleReset() {
    const seed = resetDemoCharges();
    setCharges(seed);
    setFreshToken(null);
    setError(null);
  }

  const paidRows = charges.filter((c) => c.state === "paid");
  const openRows = charges.filter((c) => c.state === "pending" || c.state === "waiting");
  const waitingCount = charges.filter((c) => c.state === "waiting").length;
  const issuesCount = charges.filter((c) => ["expired", "failed", "cancelled"].includes(c.state)).length;
  const paidCents = paidRows.reduce((total, c) => total + c.cents, 0);
  const openCents = openRows.reduce((total, c) => total + c.cents, 0);

  return (
    <main className="dashboard wrap">
      <div className="demo-banner" role="status">
        <div className="demo-banner-copy">
          <span className="demo-live-dot" aria-hidden="true" />
          <div>
            <strong>Modo demostración sin registro</strong>
            <p>Datos locales en tu navegador · Ninguna acción llama a Pey ni mueve dinero real.</p>
          </div>
        </div>
        <div className="demo-banner-actions">
          <button type="button" className="demo-reset-btn" onClick={handleReset}>
            Reiniciar demo
          </button>
          <Link className="demo-signup-btn" href="/registro">
            Crear cuenta real →
          </Link>
        </div>
      </div>

      <div className="title">
        <div>
          <div className="workspace-meta">
            <p className="workspace-name">{DEMO_MERCHANT_NAME}</p>
            <span className="workspace-pill active">Simulador activo</span>
          </div>
          <h1>Mis cobros</h1>
        </div>
        <Link className="session-link" href="/como-funciona">
          Ver recorrido
        </Link>
      </div>

      <section className="kpi-grid" aria-label="Resumen de cobros de demostración">
        <article className="kpi-card paid">
          <span className="kpi-label">Cobrado</span>
          <strong className="kpi-value">{money(paidCents)}</strong>
          <span className="kpi-sub">
            {paidRows.length} {paidRows.length === 1 ? "pago simulado" : "pagos simulados"}
          </span>
        </article>
        <article className="kpi-card pending">
          <span className="kpi-label">Por cobrar</span>
          <strong className="kpi-value">{money(openCents)}</strong>
          <span className="kpi-sub">
            {openRows.length} {openRows.length === 1 ? "enlace activo" : "enlaces activos"}
          </span>
        </article>
        <article className="kpi-card waiting">
          <span className="kpi-label">Por autorizar</span>
          <strong className="kpi-value">{waitingCount}</strong>
          <span className="kpi-sub">Esperando banco simulado</span>
        </article>
        <article className="kpi-card issues">
          <span className="kpi-label">Incidencias y cancelados</span>
          <strong className="kpi-value">{issuesCount}</strong>
          <span className="kpi-sub">Vencidos, error o cancelados</span>
        </article>
      </section>

      <div className="columns">
        <section className="sheet charge-form">
          <h2>Nuevo cobro simulado</h2>
          <p>Llena los datos o elige un ejemplo rápido para generar la tarjeta y el enlace.</p>
          <div className="demo-presets" role="group" aria-label="Ejemplos rápidos de cobro">
            {quickPresets.map((preset) => (
              <button key={preset.label} type="button" className="demo-preset-chip" onClick={() => applyPreset(preset)}>
                {preset.label}
              </button>
            ))}
          </div>
          {error && (
            <p className="notice danger" role="alert">
              {error}
            </p>
          )}
          <form onSubmit={handleCreate}>
            <label>
              Importe en pesos
              <span className="money-field">
                <span aria-hidden="true">$</span>
                <input
                  name="amount"
                  inputMode="decimal"
                  placeholder="125.00"
                  value={amountInput}
                  onChange={(event) => setAmountInput(event.target.value)}
                  required
                />{" "}
                <span aria-hidden="true">MXN</span>
              </span>
            </label>
            <label>
              Concepto
              <input
                name="concept"
                placeholder="Ej. Cuenta Mesa 7"
                maxLength={40}
                value={conceptInput}
                onChange={(event) => setConceptInput(event.target.value)}
                required
              />
            </label>
            <label>
              Celular del cliente
              <input
                inputMode="tel"
                type="tel"
                name="phone"
                placeholder="10 dígitos (ej. 5512345678)"
                aria-describedby="demo-phone-hint"
                value={phoneInput}
                onChange={(event) => setPhoneInput(event.target.value)}
                required
              />
            </label>
            <p id="demo-phone-hint" className="form-hint">
              Puedes usar cualquier número de 10 dígitos; nunca se enviará a Pey.
            </p>
            <button type="submit" className="button">
              Crear enlace demo
            </button>
          </form>
        </section>

        <section className="sheet history" id="historial">
          <h2>Cobros recientes</h2>
          <p>Abre el enlace en otra pestaña o usa el simulador dentro de “Ver detalle”.</p>
          {!hydrated ? (
            <p className="form-hint">Cargando datos de demostración…</p>
          ) : (
            <PaymentHistory
              items={charges.map((c) => {
                const previewQuery = `?m=${encodeURIComponent(c.merchantName)}&a=${encodeURIComponent(money(c.cents))}&c=${encodeURIComponent(c.concept)}`;
                const path = `/demo/pagar/${c.token}${previewQuery}`;
                const url = origin ? `${origin}${path}` : path;
                const whatsapp = `https://wa.me/52${c.phone}?text=${encodeURIComponent(
                  `Tu cobro de ${c.merchantName} por ${money(c.cents)} MXN (${c.concept}). Paga con CoDi:\n${url}`
                )}`;
                return {
                  id: c.id,
                  state: c.state,
                  concept: c.concept,
                  phone: c.phone,
                  cents: c.cents,
                  createdAt: c.createdAt,
                  content: (
                    <article key={c.id} className={freshToken === c.token ? "row fresh" : "row"}>
                      <div>
                        {freshToken === c.token && <span className="row-badge">Enlace creado</span>}
                        <strong>{c.concept}</strong>
                        <span className="row-phone">
                          Celular •••• {c.phone.slice(-4)} · {shortDate(c.createdAt)}
                        </span>
                      </div>
                      <div className="row-value">
                        <strong>{money(c.cents)}</strong>
                        <span className={`state ${c.state}`}>{stateLabels[c.state]}</span>
                      </div>
                      <div className="demo-row-controls">
                        <DemoChargeDialog
                          charge={c}
                          url={url}
                          whatsapp={whatsapp}
                          autoOpen={freshToken === c.token}
                          onTransition={handleTransition}
                          onCloseFresh={() => setFreshToken(null)}
                        />
                        {(c.state === "pending" || c.state === "waiting") && (
                          <button
                            type="button"
                            className="demo-quick-pay"
                            onClick={() => handleTransition(c.token, "paid")}
                          >
                            Simular pago ✓
                          </button>
                        )}
                      </div>
                      {!["paid", "cancelled", "expired"].includes(c.state) && (
                        <Share
                          url={url}
                          whatsapp={whatsapp}
                          cardUrl={`/api/tarjeta?m=${encodeURIComponent(c.merchantName)}&a=${encodeURIComponent(money(c.cents))}&c=${encodeURIComponent(c.concept)}`}
                          concept={c.concept}
                        />
                      )}
                    </article>
                  ),
                };
              })}
            />
          )}
        </section>
      </div>

      <Link className="back dashboard-back" href="/">
        Inicio de ALInstante
      </Link>
    </main>
  );
}

