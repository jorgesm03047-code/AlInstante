import type { Metadata } from "next";
import DemoCheckout from "./demo-checkout";

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ m?: string | string[]; a?: string | string[]; c?: string | string[] }>;
};

function previewValue(value: string | string[] | undefined, max: number, fallback: string) {
  return typeof value === "string" ? value.trim().slice(0, max) || fallback : fallback;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { token } = await params;
  const { m, a, c } = await searchParams;
  const merchant = previewValue(m, 60, "Mesa Norte (Demo)");
  const amount = previewValue(a, 24, "$420.00");
  const concept = previewValue(c, 50, "Cobro de demostración");
  const origin = process.env.APP_ORIGIN || "https://alinstante.jorgesm03047.workers.dev";
  const imageUrl = new URL(
    `/api/tarjeta?m=${encodeURIComponent(merchant)}&a=${encodeURIComponent(amount)}&c=${encodeURIComponent(concept)}`,
    origin
  ).href;
  const pageUrl = new URL(`/demo/pagar/${encodeURIComponent(token)}`, origin).href;
  const title = `Demo · ${amount} MXN · ${concept}`;
  const description = `Simulación de un cobro para ${merchant}. No se mueve dinero real.`;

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
