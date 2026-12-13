import Link from "next/link";
import { Submit } from "../submit";
import { redirect } from "next/navigation";
import { cancelCharge, createCharge, logout } from "../actions";
import { db, env, merchant, merchantName, receiverReady, status, usesPeyTestAccount } from "../../lib/server";
import { isToken, money, PEY_TEST_AMOUNT, PEY_TEST_LIMIT_MESSAGE } from "../../lib/payment";
import { Share, Refresh, ChargeDialog, PaymentHistory } from "./tools";

export const dynamic = "force-dynamic";

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso)
  );

export default async function Panel({ searchParams }: { searchParams: Promise<{ nuevo?: string | string[]; error?: string | string[] }> }) {
  if (!process.env.SUPABASE_URL) redirect("/login");
  const m = await merchant();
  if (!m) redirect("/login?next=registro");
  const params = await searchParams;
  const nuevo = isToken(params.nuevo) ? params.nuevo : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  const { data, error: readError } = await db()
    .from("charges")
    .select("id,token,phone,cents,concept,created_at,paid_at,cancelled_at,reference")
    .eq("merchant_id", m.merchant_id)
    .order("created_at", { ascending: false })
    .limit(30);
  if (readError) throw readError;
  const rows = await Promise.all(data.map(async (c) => ({ ...c, state: await status(c.id, c.paid_at, c.cancelled_at) })));
  const name = merchantName(m.merchants);
  const ready = receiverReady(m.merchants);
  const testAccount = usesPeyTestAccount(m.merchants);
  const labels: Record<string, string> = {
    paid: "Pagado",
    waiting: "Por autorizar",
    pending: "Pendiente",
    expired: "Vencido",
    failed: "Error",
    cancelled: "Cancelado",
  };
  const errorMessages: Record<string, string> = {
    datos: "Revisa el celular, el concepto y el importe.",
    limite_prueba: PEY_TEST_LIMIT_MESSAGE,
    guardar: "No se guardó el cobro. Intenta de nuevo.",
    en_curso: "No se puede cancelar un cobro con una solicitud CoDi en curso.",
    cancelar: "No se pudo cancelar el cobro. Intenta de nuevo.",
  };

  const paidRows = rows.filter((c) => c.state === "paid");
  const openRows = rows.filter((c) => c.state === "pending" || c.state === "waiting");
  const waitingCount = rows.filter((c) => c.state === "waiting").length;
  const issuesCount = rows.filter((c) => ["expired", "failed", "cancelled"].includes(c.state)).length;
  const paidCents = paidRows.reduce((total, c) => total + c.cents, 0);
  const openCents = openRows.reduce((total, c) => total + c.cents, 0);

  return (
    <main className="dashboard wrap">
      <Refresh />
      <div className="title">
        <div>
          <div className="workspace-meta">
            <p className="workspace-name">{name}</p>
            <span className={`workspace-pill ${ready ? "active" : "setup"}`}>
              {ready ? "Cuenta CoDi activa" : "Falta cuenta Pey"}
            </span>
          </div>
          <h1>Mis cobros</h1>
        </div>
        <div className="title-actions">
          <Link className="session-link" href="/demo">
            Modo demo
          </Link>
          <form action={logout}>
            <button className="session-link">Cerrar sesión</button>
          </form>
        </div>
      </div>

      {!ready && (
        <p className="notice">
          Tu comercio puede crear enlaces. Para recibir pagos CoDi, falta vincular tu cuenta activa de Pey con ALInstante.
        </p>
      )}

      <section className="kpi-grid" aria-label="Resumen de cobros recientes">
        <article className="kpi-card paid">
          <span className="kpi-label">Cobrado</span>
          <strong className="kpi-value">{money(paidCents)}</strong>
          <span className="kpi-sub">
            {paidRows.length} {paidRows.length === 1 ? "pago confirmado" : "pagos confirmados"}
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
          <span className="kpi-sub">Esperando banco del cliente</span>
        </article>
        <article className="kpi-card issues">
          <span className="kpi-label">Incidencias y cancelados</span>
          <strong className="kpi-value">{issuesCount}</strong>
          <span className="kpi-sub">Vencidos, error o cancelados</span>
        </article>
      </section>

      <div className="columns">
        <section className="sheet charge-form">
          <h2>Nuevo cobro</h2>
          <p>Prepara el enlace para enviarlo por WhatsApp.</p>
          {testAccount && (
            <p className="notice">
              <strong>Modo de prueba CoDi.</strong> {PEY_TEST_LIMIT_MESSAGE} El centavo se transfiere
              a la cuenta oficial de prueba de Pey y no se devuelve.
            </p>
          )}
          {error && (
            <p className="notice danger" role="alert">
              {Object.hasOwn(errorMessages, error) ? errorMessages[error] : "Ocurrió un error. Intenta de nuevo."}
            </p>
          )}
          <form action={createCharge}>
            <label>
              Importe en pesos
              <span className="money-field">
                <span aria-hidden="true">$</span>
                <input
                  name="amount"
                  inputMode="decimal"
                  placeholder="0.00"
                  defaultValue={testAccount ? PEY_TEST_AMOUNT : undefined}
                  readOnly={testAccount}
                  required
                />{" "}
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
                placeholder="10 dígitos"
                aria-describedby="phone-hint"
                required
              />
            </label>
            <p id="phone-hint" className="form-hint">
              Usa el celular que tu cliente tiene asociado a CoDi.
            </p>
            <Submit pending="Creando enlace…">Crear enlace de cobro</Submit>
          </form>
        </section>

        <section className="sheet history" id="historial">
          <h2>Cobros recientes</h2>
          <p>Filtra por categoría, busca por concepto o comparte enlaces pendientes.</p>
          <PaymentHistory
            items={rows.map((c) => {
              const url = new URL(`/pagar/${c.token}`, env("APP_ORIGIN")).href;
              const whatsapp = `https://wa.me/52${c.phone}?text=${encodeURIComponent(
                `Tu cobro de ${name} por ${money(c.cents)} MXN (${c.concept}). Paga con CoDi:\n${url}`
              )}`;
              return {
                id: c.id,
                state: c.state,
                concept: c.concept,
                phone: c.phone,
                cents: c.cents,
                createdAt: c.created_at,
                content: (
                  <article key={c.id} className={nuevo === c.token ? "row fresh" : "row"}>
                    <div>
                      {nuevo === c.token && <span className="row-badge">Enlace creado</span>}
                      <strong>{c.concept}</strong>
                      <span className="row-phone">
                        Celular •••• {c.phone.slice(-4)} · {shortDate(c.created_at)}
                      </span>
                    </div>
                    <div className="row-value">
                      <strong>{money(c.cents)}</strong>
                      <span className={`state ${c.state}`}>{labels[c.state]}</span>
                    </div>
                    <ChargeDialog
                      autoOpen={nuevo === c.token}
                      key={c.token}
                      token={c.token}
                      concept={c.concept}
                      amount={money(c.cents)}
                      url={url}
                      whatsapp={whatsapp}
                      initialState={c.state === "pending" && !ready ? "unconfigured" : c.state}
                      initialReference={c.reference}
                      cancelAction={cancelCharge}
                    />
                    {!["paid", "cancelled", "expired"].includes(c.state) && (
                      <Share url={url} whatsapp={whatsapp} cardUrl={`/api/pago/${c.token}/tarjeta`} concept={c.concept} />
                    )}
                  </article>
                ),
              };
            })}
          />
        </section>
      </div>

      <Link className="back dashboard-back" href="/">
        Inicio de ALInstante
      </Link>
    </main>
  );
}
