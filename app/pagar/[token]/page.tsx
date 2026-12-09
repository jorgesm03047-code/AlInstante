import {notFound} from "next/navigation";
import {charge,merchantName,receiverReady,status} from "../../../lib/server";
import {isToken,money} from "../../../lib/payment";
import Checkout from "./checkout";
export const dynamic = "force-dynamic";
export default async function Pay({params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  if (!isToken(token) || !process.env.SUPABASE_URL) notFound();
  const c=await charge(token);
  if (!c) notFound();
  const paymentStatus = await status(c.id, c.paid_at);
  const state = paymentStatus === "pending" && !receiverReady(c.merchants) ? "unconfigured" : paymentStatus;
  return <main className="center payment">
    <section className="sheet checkout">
      <div className="payment-summary">
        <div className="payment-method">Solicitud CoDi</div>
        <p className="merchant-name">{merchantName(c.merchants)}</p>
        <h1>{c.concept}</h1>
        <div className="amount">{money(c.cents)} <small>MXN</small></div>
      </div>
      <Checkout token={token} initial={{state,reference:c.reference}} />
    </section>
  </main>;
}
