import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const email = await getAccessIdentity(req, env);
    if (!email) return NextResponse.json({ error: "Valid Cloudflare Access session required." }, { status: 401 });
    const { results } = await env.DB.prepare("SELECT id, name, description, status, created_at, updated_at FROM projects WHERE owner_email = ? ORDER BY created_at DESC").bind(email).all();
    return NextResponse.json({ projects: results });
  } catch { return NextResponse.json({ error: "Project service unavailable. Verify the D1 binding and migration." }, { status: 503 }); }
}
export async function POST(req: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const email = await getAccessIdentity(req, env);
    if (!email) return NextResponse.json({ error: "Valid Cloudflare Access session required." }, { status: 401 });
    const body = await req.json() as { name?: string; description?: string };
    const name = body.name?.trim();
    if (!name) return NextResponse.json({ error: "Project name is required." }, { status: 400 });
    const id = crypto.randomUUID(), description = (body.description || "").slice(0, 2000);
    await env.DB.prepare("INSERT INTO projects (id, owner_email, name, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'active', unixepoch(), unixepoch())").bind(id, email, name.slice(0,120), description).run();
    return NextResponse.json({ project: { id, name: name.slice(0,120), description, status: "active" } }, { status: 201 });
  } catch { return NextResponse.json({ error: "Project could not be saved. Verify the D1 binding and migration." }, { status: 503 }); }
}
