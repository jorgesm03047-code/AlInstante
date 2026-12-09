import { NextResponse } from "next/server";
import { auth, env } from "../../../lib/server";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  if (code) {
    const { error } = await (await auth()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/registro", env("APP_ORIGIN")));
  }
  return NextResponse.redirect(new URL("/login?next=registro", env("APP_ORIGIN")));
}
