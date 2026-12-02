import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const email = req.headers.get("cf-access-authenticated-user-email");
  if (!email) return NextResponse.json({ error: "Cloudflare Access authentication required." }, { status: 401 });
  try {
    const { env } = await getCloudflareContext({ async: true });
    const { results } = await env.DB.prepare(
      "SELECT id, project_id, title, description, status, priority, created_at, updated_at FROM tasks WHERE owner_email = ? ORDER BY created_at DESC"
    ).bind(email.toLowerCase()).all();
    return NextResponse.json({ tasks: results });
  } catch {
    return NextResponse.json({ error: "D1 is not configured. Apply the Cloudflare D1 migrations." }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const email = req.headers.get("cf-access-authenticated-user-email");
  if (!email) return NextResponse.json({ error: "Cloudflare Access authentication required." }, { status: 401 });
  try {
    const body = await req.json() as { title?: string; description?: string; priority?: string; project_id?: string };
    if (!body.title?.trim()) return NextResponse.json({ error: "Task title is required." }, { status: 400 });
    const { env } = await getCloudflareContext({ async: true });
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO tasks (id, owner_email, project_id, title, description, status, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'todo', ?, unixepoch(), unixepoch())"
    ).bind(id, email.toLowerCase(), body.project_id || null, body.title.trim().slice(0, 200), (body.description || "").slice(0, 2000), ["low", "medium", "high"].includes(body.priority || "") ? body.priority : "medium").run();
    return NextResponse.json({ task: { id, title: body.title.trim(), status: "todo" } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "D1 is not configured or the request could not be saved." }, { status: 503 });
  }
}
