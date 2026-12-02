import { NextResponse } from "next/server";

// Authentication is enforced at the Cloudflare edge by Cloudflare Access.
export async function POST() {
  return NextResponse.json({ error: "Use Cloudflare Access to authenticate." }, { status: 410 });
}
