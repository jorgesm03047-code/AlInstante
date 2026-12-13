import { NextResponse } from "next/server";
import { auth, env } from "../../../lib/server";

const isAuthParameter = (value: string | undefined): value is string =>
  typeof value === "string" && value.length <= 256 && /^[A-Za-z0-9_-]+$/.test(value);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const origin = env("APP_ORIGIN");
  const codes = params.getAll("code");
  const flowIds = params.getAll("sb_flow_id");
  const [code] = codes;
  const [flowId] = flowIds;
  let destination = "/registro?estado=error";

  // Only exchange codes tied to this browser's PKCE verifier.
  if (codes.length === 1 && isAuthParameter(code) && flowIds.length <= 1 &&
      (flowId === undefined || isAuthParameter(flowId)) && !params.has("token_hash")) {
    try {
      const client = await auth();
      const { error } = await client.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
      if (!error) destination = "/registro";
    } catch {
      // A failed exchange must not change the redirect destination.
    }
  }

  return NextResponse.redirect(new URL(destination, origin), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
