"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEMO_STORAGE_KEY,
  loadDemoCharges,
  saveDemoCharges,
  transitionDemoCharge,
  type DemoCharge,
  type DemoState,
} from "../../../../lib/demo";
import { money } from "../../../../lib/payment";
import { PaymentReceipt } from "../../../payment-receipt";

export default function DemoCheckout({ token }: { token: string }) {
  const [charge, setCharge] = useState<DemoCharge | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      const list = loadDemoCharges();
      setCharge(list.find((item) => item.token === token) ?? null);
      setReady(true);
    };
    sync();

    const onStorage = (event: StorageEvent) => {
      if (event.key === DEMO_STORAGE_KEY) sync();
    };
    window.addEventListener("storage", onStorage);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") sync();
    }, 1500);
    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(timer);
    };
  }, [token]);

  function applyState(nextState: DemoState) {
    const currentList = loadDemoCharges();
    const result = transitionDemoCharge(currentList, token, nextState);
    if (result.updated) {
      saveDemoCharges(result.charges);
      setCharge(result.updated);
    }
  }

  if (!ready) {
    return (
      <main className="center payment">
        <section className="sheet checkout">
          <p>Cargando cobro de demostración…</p>
        </section>
      </main>
    );
  }

  if (!charge) {
    return (
      <main className="center payment">
        <section className="sheet checkout">
          <div className="payment-method">Modo demostración</div>
          <h1>Enlace no encontrado en este navegador</h1>
          <p>Los cobros de demostración son locales y aislados por navegador. Crea o abre uno desde el panel demo.</p>
          <Link className="button" href="/demo">
            Ir al panel demo
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="center payment">
      <section className="sheet checkout">
        <div className="checkout-brand">
          <img src="/icon.png" width="24" height="22" alt="" />
          <span>
            AL<strong>Instante</strong>
          </span>
        </div>
        <div className="payment-summary">
          <div className="payment-method">Solicitud CoDi · Demostración (sin Pey)</div>
          <p className="merchant-name">{charge.merchantName}</p>
          <h1>{charge.concept}</h1>
          <div className="amount">
            {money(charge.cents)} <small>MXN</small>
          </div>
        </div>

        {charge.state === "paid" ? (
          <PaymentReceipt reference={charge.reference} />
        ) : (
          <>
            <div role="status" className={charge.state === "pending" ? "" : "notice"}>
              {charge.state === "waiting" && (
                <p>Solicitud simulada enviada. Usa el botón de abajo para autorizar el pago como si estuvieras en tu banco.</p>
              )}
              {charge.state === "expired" && <p>La solicitud simulada venció. Puedes volver a intentarlo.</p>}
              {charge.state === "failed" && <p>Se simuló un fallo de envío. Puedes volver a intentarlo.</p>}
              {charge.state === "cancelled" && (
                <p>Este cobro fue cancelado por el comercio. Si todavía necesitas pagar, pídele un nuevo enlace.</p>
              )}
            </div>

            {charge.state === "pending" && (
              <p>Al solicitar el pago, simularemos el envío CoDi localmente sin contactar a Pey ni a ningún banco.</p>
            )}

            {charge.state !== "waiting" && charge.state !== "cancelled" && (
              <button className="button" type="button" onClick={() => applyState("waiting")}>
                Solicitar pago CoDi (simulado)
              </button>
            )}

            {charge.state === "waiting" && (
              <div className="demo-simulator">
                <p className="demo-simulator-title">Simulador de app bancaria</p>
                <div className="demo-simulator-actions">
                  <button type="button" className="demo-action primary" onClick={() => applyState("paid")}>
                    Autorizar pago en banco
                  </button>
                  <button type="button" className="demo-action" onClick={() => applyState("expired")}>
                    Simular vencimiento
                  </button>
                  <button type="button" className="demo-action" onClick={() => applyState("failed")}>
                    Simular error
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <p className="auth-foot">
          <Link href="/demo">← Volver al panel demo</Link>
        </p>
      </section>
    </main>
  );
}

