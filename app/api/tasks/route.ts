import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const email = await getAccessIdentity(req, env);
    if (!email) return NextResponse.json({ error: "Valid Cloudflare Access session required." }, { status: 401 });
    const { results } = await env.DB.prepare("SELECT id, project_id, title, description, status, priority, created_at, updated_at FROM tasks WHERE owner_email = ? ORDER BY created_at DESC").bind(email).all();
    return NextResponse.json({ tasks: results });
  } catch { return NextResponse.json({ error: "Task service unavailable. Verify the D1 binding and migration." }, { status: 503 }); }
}
export async function POST(req: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const email = await getAccessIdentity(req, env);
    if (!email) return NextResponse.json({ error: "Valid Cloudflare Access session required." }, { status: 401 });
    const body = await req.json() as { title?: string; description?: string; priority?: string; project_id?: string };
    const title = body.title?.trim();
    if (!title) return NextResponse.json({ error: "Task title is required." }, { status: 400 });
    if (body.project_id) {
      const project = await env.DB.prepare("SELECT id FROM projects WHERE id = ? AND owner_email = ?").bind(body.project_id, email).first();
      if (!project) return NextResponse.json({ error: "Project not found in this workspace." }, { status: 404 });
    }
    const id = crypto.randomUUID(), description = (body.description || "").slice(0,2000);
    const priority: "low" | "medium" | "high" | "urgent" = ["low","medium","high","urgent"].includes(body.priority || "") ? body.priority as "low" | "medium" | "high" | "urgent" : "medium";
    await env.DB.prepare("INSERT INTO tasks (id, owner_email, project_id, title, description, status, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'todo', ?, unixepoch(), unixepoch())").bind(id, email, body.project_id || null, title.slice(0,200), description, priority).run();
    return NextResponse.json({ task: { id, title: title.slice(0,200), status: "todo", priority } }, { status: 201 });
  } catch { return NextResponse.json({ error: "Task could not be saved. Verify the D1 binding and migration." }, { status: 503 }); }
}
