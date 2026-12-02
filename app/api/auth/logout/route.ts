import { NextResponse } from "next/server";

// End the Cloudflare Access session from the Access logout endpoint.
export async function POST() {
  return NextResponse.json({ ok: true, message: "Sign out through your Cloudflare Access session." });
}
