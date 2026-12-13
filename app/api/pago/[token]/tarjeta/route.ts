import { charge, merchantName } from "../../../../../lib/server";
import { isToken, money } from "../../../../../lib/payment";
import { renderChargeCard } from "../../../../../lib/card-image";

type Context = { params: Promise<{ token: string }> };

export async function GET(_req: Request, context: Context) {
  const { token } = await context.params;
  if (!isToken(token) || !process.env.SUPABASE_URL) {
    return new Response("Not found", { status: 404 });
  }
  const c = await charge(token);
  if (!c) return new Response("Not found", { status: 404 });

  const image = renderChargeCard({
    merchantName: merchantName(c.merchants),
    amount: money(c.cents),
    concept: c.concept,
    paid: Boolean(c.paid_at),
  });
  image.headers.set("Cache-Control", "private, no-store");
  image.headers.set("X-Robots-Tag", "noindex, nofollow");
  return image;
}

