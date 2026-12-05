import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const d1 = Boolean(env.DB), r2 = Boolean(env.ASSETS_BUCKET);
    const access = Boolean(env.CF_ACCESS_TEAM_DOMAIN && env.CF_ACCESS_AUD);
    const ai = Boolean(env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY);
    const ready = d1 && access;
    return NextResponse.json({ app:"J-ROC AI Command Center", status:ready?"ready":"configuration-required", services:{database:d1?"bound":"missing",objectStorage:r2?"bound":"missing",identity:access?"configured":"missing",ai:ai?"configured":"not-configured"}, version:"2.1.0" }, {status:ready?200:503});
  } catch {
    return NextResponse.json({app:"J-ROC AI Command Center",status:"configuration-required",services:{database:"unavailable",objectStorage:"unavailable",identity:"unavailable",ai:"unknown"},version:"2.1.0"},{status:503});
  }
}
