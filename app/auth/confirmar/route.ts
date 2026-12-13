import { NextResponse } from "next/server";
import { env } from "../../../lib/server";

export function GET() {
  return NextResponse.redirect(new URL("/registro", env("APP_ORIGIN")), {
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
