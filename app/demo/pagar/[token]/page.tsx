import type { Metadata } from "next";
import DemoCheckout from "./demo-checkout";

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ m?: string; a?: string; c?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { token } = await params;
  const { m, a, c } = await searchParams;
  const merchant = (m ?? "Mesa Norte (Demo)").trim().slice(0, 60) || "Mesa Norte (Demo)";
  const amount = (a ?? "$420.00").trim().slice(0, 24) || "$420.00";
  const concept = (c ?? "Cobro de demostración").trim().slice(0, 50) || "Cobro de demostración";
  const origin = process.env.APP_ORIGIN || "https://alinstante.jorgesm03047.workers.dev";
  const imageUrl = new URL(
    `/api/tarjeta?m=${encodeURIComponent(merchant)}&a=${encodeURIComponent(amount)}&c=${encodeURIComponent(concept)}`,
    origin
  ).href;
  const pageUrl = new URL(`/demo/pagar/${token}`, origin).href;
  const title = `${amount} MXN · ${concept}`;
  const description = `Cobro CoDi de ${merchant} por ${amount} MXN (${concept}). Abre el enlace para pagar.`;

  return {
    title,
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
          alt: `${merchant} · ${amount} MXN · ${concept}`,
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

export default async function DemoPayPage({ params }: Props) {
  const { token } = await params;
  return <DemoCheckout token={token} />;
}
