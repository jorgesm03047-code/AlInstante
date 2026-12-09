import {notFound} from "next/navigation";
import {charge,merchantName,status} from "../../../lib/server";
import {isToken,money} from "../../../lib/payment";
import Checkout from "./checkout";
export const dynamic = "force-dynamic";
export default async function Pay({params}:{params:Promise<{token:string}>}) {
  const {token}=await params;
  if (!isToken(token) || !process.env.SUPABASE_URL) notFound();
  const c=await charge(token);
  if (!c) notFound();
  return <main className="center"><section className="sheet checkout">
    <p>{merchantName(c.merchants)}</p><h1>{c.concept}</h1>
    <div className="amount">{money(c.cents)} <small>MXN</small></div>
    <Checkout token={token} initial={{state:await status(c.id,c.paid_at),reference:c.reference}} />
  </section></main>;
}
