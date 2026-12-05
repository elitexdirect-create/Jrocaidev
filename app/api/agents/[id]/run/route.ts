import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";

export const dynamic = "force-dynamic";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const runtime = env as unknown as {
      DB: { prepare: (sql: string) => { bind: (...values: unknown[]) => { first: <T>() => Promise<T | null>; run: () => Promise<unknown> } } };
      OPENROUTER_API_KEY?: string; OPENROUTER_MODEL?: string; NEXT_PUBLIC_APP_URL?: string;
    };
    const email = await getAccessIdentity(req, env);
    if (!email) return NextResponse.json({ error: "Valid Cloudflare Access session required." }, { status: 401 });

    const { id } = await context.params;
    const agent = await runtime.DB.prepare(
      "SELECT id,name,role,description,provider,model,status FROM agents WHERE id=? AND owner_email=?"
    ).bind(id, email).first<{id:string;name:string;role:string;description:string;provider:string|null;model:string|null;status:string}>();
    if (!agent) return NextResponse.json({ error: "Agent not found." }, { status: 404 });
    if (agent.status !== "active") return NextResponse.json({ error: "Activate this worker before running it." }, { status: 409 });

    const body = await req.json() as { prompt?: string };
    const prompt = body.prompt?.trim();
    if (!prompt) return NextResponse.json({ error: "A task prompt is required." }, { status: 400 });
    if (prompt.length > 8000) return NextResponse.json({ error: "Prompt exceeds the 8,000 character limit." }, { status: 413 });

    const key = runtime.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;
    if (!key) return NextResponse.json({ error: "OpenRouter is not configured. Add OPENROUTER_API_KEY as a Worker secret." }, { status: 503 });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "HTTP-Referer": runtime.NEXT_PUBLIC_APP_URL || "https://jrocai.online",
        "X-Title": "J-ROC AI Workforce"
      },
      body: JSON.stringify({
        model: agent.model || runtime.OPENROUTER_MODEL || "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: `You are ${agent.name}, a J-ROC AI workforce agent. Role: ${agent.role}. Instructions: ${agent.description || "Perform the assigned role carefully."} Complete the task using only your language-model capabilities. Do not claim to have changed external systems, sent messages, or executed actions unless a connected tool actually did so. Return a concise result and clearly identify assumptions or required human actions.` },
          { role: "user", content: prompt }
        ],
        max_tokens: 1600
      })
    });
    const data = await response.json() as { error?: { message?: string }; choices?: { message?: { content?: string } }[] };
    if (!response.ok) return NextResponse.json({ error: data.error?.message || "AI provider request failed." }, { status: 502 });
    const result = data.choices?.[0]?.message?.content || "No response returned.";
    await env.DB.prepare(
      "INSERT INTO activity_logs(id,owner_email,action,details,created_at) VALUES(?,?,?,?,unixepoch())"
    ).bind(crypto.randomUUID(), email, "agent.run", JSON.stringify({ agent_id: id, agent_name: agent.name }),).run();
    return NextResponse.json({ agent: { id, name: agent.name }, result });
  } catch {
    return NextResponse.json({ error: "Workforce execution failed. Verify D1, Access, and OpenRouter configuration." }, { status: 503 });
  }
}
