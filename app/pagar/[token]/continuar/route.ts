import { isToken } from "../../../../lib/payment";
import { hostedCheckoutUrl } from "../../../../lib/pey-hosted";
import { attemptSnapshot, charge, env } from "../../../../lib/server";

type Context = { params: Promise<{ token: string }> };

export async function GET(_: Request, { params }: Context) {
  const { token } = await params;
  if (!isToken(token)) return new Response(null, { status: 404 });
  try {
    const c = await charge(token);
    if (!c) return new Response(null, { status: 404 });
    const { hostedLinkId } = await attemptSnapshot(c.id, c.paid_at, c.cancelled_at);
    const href = hostedCheckoutUrl(hostedLinkId) ?? new URL(`/pagar/${token}`, env("APP_ORIGIN")).href;
    return new Response(null, {
      status: 303,
      headers: { Location: href, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
