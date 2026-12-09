import { renderChargeCard } from "../../../lib/card-image";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const merchant = (searchParams.get("m") ?? "ALInstante Demo").trim().slice(0, 60) || "ALInstante Demo";
  const amount = (searchParams.get("a") ?? "$0.00").trim().slice(0, 24) || "$0.00";
  const concept = (searchParams.get("c") ?? "Cobro de demostración").trim().slice(0, 50) || "Cobro de demostración";
  const paid = searchParams.get("paid") === "1";

  const image = renderChargeCard({
    merchantName: merchant,
    amount,
    concept,
    paid,
    demo: true,
  });
  image.headers.set("Cache-Control", "public, max-age=300");
  return image;
}

