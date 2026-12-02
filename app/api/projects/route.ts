import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

function identity(req: Request) {
  // Cloudflare Access injects this header after authenticating the visitor at the edge.
  return req.headers.get("cf-access-authenticated-user-email");
}

export async function GET(req: Request) {
  const email = identity(req);
  if (!email) return NextResponse.json({ error: "Cloudflare Access authentication required." }, { status: 401 });
  try {
    const { env } = await getCloudflareContext({ async: true });
    const { results } = await env.DB.prepare(
      "SELECT id, name, description, status, created_at, updated_at FROM projects WHERE owner_email = ? ORDER BY created_at DESC"
    ).bind(email.toLowerCase()).all();
    return NextResponse.json({ projects: results });
  } catch {
    return NextResponse.json({ error: "D1 is not configured. Apply the Cloudflare D1 migrations." }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const email = identity(req);
  if (!email) return NextResponse.json({ error: "Cloudflare Access authentication required." }, { status: 401 });
  try {
    const body = await req.json() as { name?: string; description?: string };
    if (!body.name?.trim()) return NextResponse.json({ error: "Project name is required." }, { status: 400 });
    const { env } = await getCloudflareContext({ async: true });
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO projects (id, owner_email, name, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'active', unixepoch(), unixepoch())"
    ).bind(id, email.toLowerCase(), body.name.trim().slice(0, 120), (body.description || "").slice(0, 2000)).run();
    return NextResponse.json({ project: { id, name: body.name.trim(), description: body.description || "", status: "active" } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "D1 is not configured or the request could not be saved." }, { status: 503 });
  }
}
