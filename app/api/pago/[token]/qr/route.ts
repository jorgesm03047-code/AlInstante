import QRCode from "qrcode";
import { isToken } from "../../../../../lib/payment";
import { hostedCheckoutUrl } from "../../../../../lib/pey-hosted";
import { attemptSnapshot, charge, env } from "../../../../../lib/server";

type Context = { params: Promise<{ token: string }> };

export async function GET(_: Request, { params }: Context) {
  const { token } = await params;
  if (!isToken(token)) return new Response(null, { status: 404 });
  try {
    const c = await charge(token);
    if (!c || c.paid_at || c.cancelled_at) return new Response(null, { status: 404 });
    const { hostedLinkId } = await attemptSnapshot(c.id, c.paid_at, c.cancelled_at);
    const href = hostedCheckoutUrl(hostedLinkId);
    if (!href) return new Response(null, { status: 404 });
    const redirectUrl = new URL(`/pagar/${token}/continuar`, env("APP_ORIGIN")).href;
    const svg = await QRCode.toString(redirectUrl, { type: "svg", errorCorrectionLevel: "M", width: 280, margin: 4 });
    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
