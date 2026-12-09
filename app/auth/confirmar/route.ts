import { NextResponse } from "next/server";
import { auth, env } from "../../../lib/server";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code")?.trim();
  const origin = env("APP_ORIGIN");
  if (code && code.length <= 512) {
    try {
      const { error } = await (await auth()).auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(new URL("/registro", origin), {
          headers: { "Cache-Control": "no-store" },
        });
      }
    } catch {
      // Fall through to safe login redirect.
    }
  }
  return NextResponse.redirect(new URL("/login?next=registro", origin), {
    headers: { "Cache-Control": "no-store" },
  });
}
