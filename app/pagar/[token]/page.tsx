import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { attemptSnapshot, charge, env, merchantName, receiverReady } from "../../../lib/server";
import { isToken, money } from "../../../lib/payment";
import Checkout from "./checkout";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  if (!isToken(token) || !process.env.SUPABASE_URL) {
    return { title: "Cobro CoDi", robots: { index: false, follow: false } };
  }
  const c = await charge(token).catch(() => null);
  if (!c) return { title: "Cobro CoDi", robots: { index: false, follow: false } };

  const merchant = merchantName(c.merchants);
  const formattedAmount = money(c.cents);
  const title = `${formattedAmount} MXN · ${c.concept}`;
  const description = `Cobro CoDi de ${merchant} por ${formattedAmount} MXN (${c.concept}). Abre el enlace para pagar.`;
  const origin = process.env.APP_ORIGIN ? env("APP_ORIGIN") : "https://alinstante.jorgesm03047.workers.dev";
  const pageUrl = new URL(`/pagar/${token}`, origin).href;
  const imageUrl = new URL(`/api/pago/${token}/tarjeta`, origin).href;

  return {
    title,
    robots: { index: false, follow: false },
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: pageUrl,
      siteName: "ALInstante",
      images: [
        {
          url: imageUrl,
          width: 900,
          height: 900,
          type: "image/png",
          alt: `${merchant} · ${formattedAmount} MXN · ${c.concept}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function Pay({ params }: Props) {
  const { token } = await params;
  if (!isToken(token) || !process.env.SUPABASE_URL) notFound();
  const c = await charge(token);
  if (!c) notFound();
  const snapshot = await attemptSnapshot(c.id, c.paid_at, c.cancelled_at);
  const state = snapshot.state === "pending" && !receiverReady(c.merchants) ? "unconfigured" : snapshot.state;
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
          <div className="payment-method">Solicitud CoDi</div>
          <p className="merchant-name">{merchantName(c.merchants)}</p>
          <h1>{c.concept}</h1>
          <div className="amount">
            {money(c.cents)} <small>MXN</small>
          </div>
        </div>
        <Checkout token={token} initial={{ state, reference: c.reference, uncertain: snapshot.uncertain }} />
        <p className="checkout-trust">Transferencia directa cuenta a cuenta vía CoDi® · Conexión cifrada</p>
      </section>
    </main>
  );
}
