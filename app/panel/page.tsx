import { redirect } from "next/navigation";
import { createCharge, logout } from "../actions";
import { db, env, merchant, merchantName, status } from "../../lib/server";
import { money } from "../../lib/payment";
import { Share, Refresh } from "./tools";

export const dynamic = "force-dynamic";

export default async function Panel({searchParams}: {searchParams:Promise<{nuevo?:string;error?:string}>}) {
  if (!process.env.SUPABASE_URL) redirect("/");
  const m = await merchant();
  if (!m) return <main className="center"><section className="sheet"><h1>Acceso al panel</h1><p>Inicia sesión con una cuenta asociada a un comercio.</p><a href="/">Volver al acceso</a><form action={logout}><button>Cerrar sesión</button></form></section></main>;
  const {nuevo,error} = await searchParams;
  const {data,error: readError} = await db().from("charges").select("id,token,phone,cents,concept,paid_at")
    .eq("merchant_id",m.merchant_id).order("created_at",{ascending:false}).limit(30);
  if (readError) throw readError;
  const rows = await Promise.all(data.map(async (c)=>({...c,state:await status(c.id,c.paid_at)})));
  const name = merchantName(m.merchants);
  const labels: Record<string,string> = {paid:"Pagado",waiting:"Por autorizar",pending:"Pendiente",expired:"Vencido",failed:"Error"};
  return <main className="dashboard">
    <Refresh />
    <div className="title"><div><p>{name}</p><h1>Cobros</h1></div><form action={logout}><button className="secondary">Cerrar sesión</button></form></div>
    <div className="columns">
      <section className="sheet"><h2>Nuevo cobro</h2>{error && <p role="alert">{error === "datos" ? "Revisa el celular, el concepto y el importe." : "El cobro no se pudo guardar."}</p>}
        <form action={createCharge}>
          <label>Celular del cliente<input inputMode="tel" type="tel" name="phone" placeholder="10 dígitos" required /></label>
          <label>Importe en MXN<input name="amount" inputMode="decimal" placeholder="80.00" required /></label>
          <label>Concepto<input name="concept" placeholder="Desayuno" maxLength={40} required /></label>
          <button>Crear enlace de cobro</button>
        </form>
      </section>
      <section className="sheet history"><h2>Historial de cobros</h2>
      {rows.length === 0 && <p>Todavía no tienes cobros. Crea uno para compartirlo por WhatsApp.</p>}
      {rows.map(c => {
        const url = new URL(`/pagar/${c.token}`,env("APP_ORIGIN")).href;
        return <article key={c.id} className={nuevo === c.token ? "row fresh" : "row"}>
          <div><strong>{c.concept}</strong><span>Celular •••• {c.phone.slice(-4)}</span></div>
          <div><strong>{money(c.cents)}</strong><span className={c.state==="paid"?"paid":""}>{labels[c.state]}</span></div>
          <Share url={url} whatsapp={`https://wa.me/52${c.phone}?text=${encodeURIComponent(`Tu cobro de ${name} por ${money(c.cents)} MXN (${c.concept}). Paga con CoDi: ${url}`)}`} />
        </article>;
      })}
      </section>
    </div>
  </main>;
}
