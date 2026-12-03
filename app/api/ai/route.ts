import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const identity = await getAccessIdentity(req, env);
    if (!identity) return NextResponse.json({ error: "Valid Cloudflare Access session required." }, { status: 401 });

    const body = await req.json() as { message?: string };
    const message = body.message?.trim();
    if (!message) return NextResponse.json({ error: "Enter a command." }, { status: 400 });
    if (message.length > 8000) return NextResponse.json({ error: "Prompt exceeds the 8,000 character limit." }, { status: 413 });

    const key = env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;
    if (!key) return NextResponse.json({ error: "AI provider not connected. Add OPENROUTER_API_KEY as a Cloudflare Worker secret." }, { status: 503 });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json",
        "HTTP-Referer": env.NEXT_PUBLIC_APP_URL || "https://jrocai.online",
        "X-Title": "J-ROC AI Command Center"
      },
      body: JSON.stringify({
        model: env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: "You are J-ROC AI, an operations copilot. Help plan business, creative, and software workflows. Be precise. Never claim to have performed actions outside available tools." },
          { role: "user", content: message }
        ],
        max_tokens: 1200
      })
    });
    const data = await response.json() as { error?: { message?: string }; choices?: { message?: { content?: string } }[] };
    if (!response.ok) return NextResponse.json({ error: data.error?.message || "AI provider request failed." }, { status: 502 });
    return NextResponse.json({ reply: data.choices?.[0]?.message?.content || "No response from model." });
  } catch {
    return NextResponse.json({ error: "AI service unavailable. Check Cloudflare bindings and provider configuration." }, { status: 503 });
  }
}
