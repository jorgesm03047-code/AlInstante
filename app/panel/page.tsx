import Link from "next/link";
import { Submit } from "../submit";
import { redirect } from "next/navigation";
import { cancelCharge, createCharge, logout } from "../actions";
import { db, env, merchant, merchantName, receiverReady, status } from "../../lib/server";
import { money } from "../../lib/payment";
import { Share, Refresh, ChargeDialog, PaymentHistory } from "./tools";

export const dynamic = "force-dynamic";

export default async function Panel({searchParams}: {searchParams:Promise<{nuevo?:string;error?:string}>}) {
  if (!process.env.SUPABASE_URL) redirect("/login");
  const m = await merchant();
  if (!m) redirect("/login?next=registro");
  const {nuevo,error} = await searchParams;
  const {data,error: readError} = await db().from("charges").select("id,token,phone,cents,concept,paid_at,cancelled_at")
    .eq("merchant_id",m.merchant_id).order("created_at",{ascending:false}).limit(30);
  if (readError) throw readError;
  const rows = await Promise.all(data.map(async (c)=>({...c,state:await status(c.id,c.paid_at,c.cancelled_at)})));
  const name = merchantName(m.merchants);
  const labels: Record<string,string> = {paid:"Pagado",waiting:"Por autorizar",pending:"Pendiente",expired:"Vencido",failed:"Error",cancelled:"Cancelado"};
  const errorMessages: Record<string, string> = {
    datos: "Revisa el celular, el concepto y el importe.",
    guardar: "No se guardó el cobro. Intenta de nuevo.",
    en_curso: "No se puede cancelar un cobro con una solicitud CoDi en curso.",
    cancelar: "No se pudo cancelar el cobro. Intenta de nuevo.",
  };
  return <main className="dashboard wrap">
    <Refresh />
    <div className="title">
      <div><p className="workspace-name">{name}</p><h1>Mis cobros</h1></div>
      <form action={logout}><button className="session-link">Cerrar sesión</button></form>
    </div>
    {!receiverReady(m.merchants) && <p className="notice">Tu comercio puede crear enlaces. Para recibir pagos CoDi, falta vincular tu cuenta de Pey con ALInstante.</p>}
    <div className="columns">
      <section className="sheet charge-form">
        <h2>Nuevo cobro</h2>
        <p>Prepara el enlace para enviarlo por WhatsApp.</p>
        {error && <p className="notice danger" role="alert">{errorMessages[error] ?? "Ocurrió un error. Intenta de nuevo."}</p>}
        <form action={createCharge}>
          <label>Importe en pesos
            <span className="money-field"><span aria-hidden="true">$</span><input name="amount" inputMode="decimal" placeholder="0.00" required /> <span aria-hidden="true">MXN</span></span>
          </label>
          <label>Concepto<input name="concept" placeholder="Ej. Pedido de pan" maxLength={40} required /></label>
          <label>Celular del cliente<input inputMode="tel" type="tel" name="phone" placeholder="10 dígitos" aria-describedby="phone-hint" required /></label>
          <p id="phone-hint" className="form-hint">Usa el celular que tu cliente tiene asociado a CoDi.</p>
          <Submit pending="Creando enlace…">Crear enlace de cobro</Submit>
        </form>
      </section>
      <section className="sheet history" id="historial">
        <h2>Cobros recientes</h2>
        <p>Consulta el estado y comparte los enlaces pendientes.</p>
        <PaymentHistory items={rows.map(c => {
          const url = new URL(`/pagar/${c.token}`, env("APP_ORIGIN")).href;
          return { id: c.id, state: c.state, content: <article key={c.id} className={nuevo === c.token ? "row fresh" : "row"}>
            <div>{nuevo === c.token && <span className="row-phone">Enlace creado</span>}<strong>{c.concept}</strong><span className="row-phone">Celular •••• {c.phone.slice(-4)}</span></div>
            <div className="row-value"><strong>{money(c.cents)}</strong><span className={`state ${c.state}`}>{labels[c.state]}</span></div>
            <ChargeDialog autoOpen={nuevo === c.token} key={c.token} token={c.token} concept={c.concept} amount={money(c.cents)} url={url}
              whatsapp={`https://wa.me/52${c.phone}?text=${encodeURIComponent(`Tu cobro de ${name} por ${money(c.cents)} MXN (${c.concept}). Paga con CoDi: ${url}`)}`}
              initialState={c.state === "pending" && !receiverReady(m.merchants) ? "unconfigured" : c.state}
              cancelAction={cancelCharge} />
            {c.state !== "paid" && c.state !== "cancelled" && <Share url={url} whatsapp={`https://wa.me/52${c.phone}?text=${encodeURIComponent(`Tu cobro de ${name} por ${money(c.cents)} MXN (${c.concept}). Paga con CoDi: ${url}`)}`} />}
          </article> };
        })} />
      </section>
    </div>
    <dl className="charge-totals" aria-label="Resumen de los cobros recientes">
      <div><dt>Cobros recientes</dt><dd>{rows.length}</dd></div>
      <div><dt>Pagados</dt><dd>{rows.filter(c => c.state === "paid").length}</dd></div>
      <div><dt>Importe pagado</dt><dd>{money(rows.reduce((total, c) => c.state === "paid" ? total + c.cents : total, 0))}</dd></div>
    </dl>
    <Link className="back dashboard-back" href="/">Inicio de ALInstante</Link>
  </main>;
}
