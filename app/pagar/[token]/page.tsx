import {notFound} from "next/navigation";
import {attemptSnapshot,charge,merchantName,receiverReady} from "../../../lib/server";
import {isToken,money} from "../../../lib/payment";
import Checkout from "./checkout";
export const dynamic = "force-dynamic";
export default async function Pay({params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  if (!isToken(token) || !process.env.SUPABASE_URL) notFound();
  const c=await charge(token);
  if (!c) notFound();
  const snapshot = await attemptSnapshot(c.id, c.paid_at, c.cancelled_at);
  const state = snapshot.state === "pending" && !receiverReady(c.merchants) ? "unconfigured" : snapshot.state;
  return <main className="center payment">
    <section className="sheet checkout">
      <div className="payment-summary">
        <div className="payment-method">Solicitud CoDi</div>
        <p className="merchant-name">{merchantName(c.merchants)}</p>
        <h1>{c.concept}</h1>
        <div className="amount">{money(c.cents)} <small>MXN</small></div>
      </div>
      <Checkout token={token} initial={{state,reference:c.reference,uncertain:snapshot.uncertain}} />
    </section>
  </main>;
}
