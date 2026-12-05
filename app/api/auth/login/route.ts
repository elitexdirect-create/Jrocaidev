import { NextResponse } from "next/server";
export async function POST() {
  return NextResponse.json({ error: "Password login is disabled. Configure Cloudflare Access to authenticate users at the edge." }, { status: 410 });
}
