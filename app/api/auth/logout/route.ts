import { NextResponse } from "next/server";
export async function POST() {
  return NextResponse.json({ error: "Sign out through the Cloudflare Access session." }, { status: 410 });
}
