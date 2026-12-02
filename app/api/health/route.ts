import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export async function GET() {
  let d1 = false;
  let r2 = false;
  try {
    const { env } = await getCloudflareContext({ async: true });
    d1 = Boolean(env.DB);
    r2 = Boolean(env.ASSETS_BUCKET);
  } catch {
    // Local Next.js development has no Cloudflare bindings.
  }
  return NextResponse.json({
    app: "J-ROC AI Command Center",
    status: "online",
    cloudflare: { workers: true, d1: d1 ? "bound" : "not-bound", r2: r2 ? "bound" : "not-bound" },
    aiConfigured: Boolean(process.env.OPENROUTER_API_KEY),
    version: "2.0.0"
  });
}
