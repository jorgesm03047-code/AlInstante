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

        {charge.state !== "cancelled" && (
          <>
            <label className="dialog-url">
              Enlace del cobro simulado
              <input readOnly value={url} onFocus={(event) => event.target.select()} />
            </label>
            <a className="dialog-open-link" href={url} target="_blank" rel="noreferrer">
              Abrir página de pago demo ↗
            </a>
            <Share url={url} whatsapp={whatsapp} />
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
            : "Los cambios hechos en la página de pago demo se reflejan aquí automáticamente."}
        </p>
      </dialog>
    </>
  );
}

export default function DemoPanel() {
  const [charges, setCharges] = useState<DemoCharge[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [freshToken, setFreshToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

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
    const form = event.currentTarget;
    const data = new FormData(form);
    const created = createDemoChargeInput(
      String(data.get("amount") ?? ""),
      String(data.get("concept") ?? ""),
      String(data.get("phone") ?? "")
    );
    if (!created) {
      setError("Revisa el celular (10 dígitos), el concepto y el importe.");
      return;
    }
    const next = [created, ...charges].slice(0, 30);
    setCharges(next);
    saveDemoCharges(next);
    setFreshToken(created.token);
    setError(null);
    form.reset();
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

  return (
    <main className="dashboard wrap">
      <div className="demo-banner" role="status">
        <div>
          <strong>Modo demostración sin registro</strong>
          <p>Tus cobros se guardan solo en este navegador. Ninguna acción llama a Pey ni mueve dinero real.</p>
        </div>
        <button type="button" className="copy-link" onClick={handleReset}>
          Reiniciar demo
        </button>
      </div>

      <div className="title">
        <div>
          <p className="workspace-name">{DEMO_MERCHANT_NAME}</p>
          <h1>Mis cobros</h1>
        </div>
        <Link className="session-link" href="/registro">
          Crear cuenta real →
        </Link>
      </div>

      <div className="columns">
        <section className="sheet charge-form">
          <h2>Nuevo cobro simulado</h2>
          <p>Prepara un enlace de demostración para probar el flujo completo.</p>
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
                <input name="amount" inputMode="decimal" placeholder="125.00" required />{" "}
                <span aria-hidden="true">MXN</span>
              </span>
            </label>
            <label>
              Concepto
              <input name="concept" placeholder="Ej. Pedido de pan" maxLength={40} required />
            </label>
            <label>
              Celular del cliente
              <input
                inputMode="tel"
                type="tel"
                name="phone"
                placeholder="10 dígitos (ej. 5512345678)"
                aria-describedby="demo-phone-hint"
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
                const path = `/demo/pagar/${c.token}`;
                const url = origin ? `${origin}${path}` : path;
                const whatsapp = `https://wa.me/52${c.phone}?text=${encodeURIComponent(
                  `[DEMO] Cobro simulado de ${c.merchantName} por ${money(c.cents)} MXN (${c.concept}): ${url}`
                )}`;
                return {
                  id: c.id,
                  state: c.state,
                  content: (
                    <article key={c.id} className={freshToken === c.token ? "row fresh" : "row"}>
                      <div>
                        {freshToken === c.token && <span className="row-phone">Enlace creado</span>}
                        <strong>{c.concept}</strong>
                        <span className="row-phone">Celular •••• {c.phone.slice(-4)}</span>
                      </div>
                      <div className="row-value">
                        <strong>{money(c.cents)}</strong>
                        <span className={`state ${c.state}`}>{stateLabels[c.state]}</span>
                      </div>
                      <DemoChargeDialog
                        charge={c}
                        url={url}
                        whatsapp={whatsapp}
                        autoOpen={freshToken === c.token}
                        onTransition={handleTransition}
                        onCloseFresh={() => setFreshToken(null)}
                      />
                      {c.state !== "paid" && c.state !== "cancelled" && <Share url={url} whatsapp={whatsapp} />}
                    </article>
                  ),
                };
              })}
            />
          )}
        </section>
      </div>

      <dl className="charge-totals" aria-label="Resumen de los cobros de demostración">
        <div>
          <dt>Cobros recientes</dt>
          <dd>{charges.length}</dd>
        </div>
        <div>
          <dt>Pagados</dt>
          <dd>{charges.filter((c) => c.state === "paid").length}</dd>
        </div>
        <div>
          <dt>Importe pagado</dt>
          <dd>{money(charges.reduce((total, c) => (c.state === "paid" ? total + c.cents : total), 0))}</dd>
        </div>
      </dl>

      <Link className="back dashboard-back" href="/">
        Inicio de ALInstante
      </Link>
    </main>
  );
}

