import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const email = await getAccessIdentity(req, env);
    if (!email) return NextResponse.json({error:"Valid Cloudflare Access session required."},{status:401});
    const {results}=await env.DB.prepare("SELECT id,name,role,description,provider,model,status,created_at,updated_at FROM agents WHERE owner_email=? ORDER BY created_at DESC").bind(email).all();
    return NextResponse.json({agents:results});
  } catch { return NextResponse.json({error:"Agent service unavailable. Verify the D1 migration."},{status:503}); }
}
export async function POST(req: Request) {
  try {
    const {env}=await getCloudflareContext({async:true});
    const email=await getAccessIdentity(req,env);
    if(!email)return NextResponse.json({error:"Valid Cloudflare Access session required."},{status:401});
    const body=await req.json() as {name?:string;role?:string;description?:string;provider?:string;model?:string};
    const name=body.name?.trim(), role=body.role?.trim();
    if(!name||!role)return NextResponse.json({error:"Agent name and role are required."},{status:400});
    const id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO agents(id,owner_email,name,role,description,provider,model,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'draft',unixepoch(),unixepoch())").bind(id,email,name.slice(0,100),role.slice(0,100),(body.description||"").slice(0,2000),body.provider?.slice(0,80)||null,body.model?.slice(0,120)||null).run();
    return NextResponse.json({agent:{id,name,role,status:"draft"}},{status:201});
  } catch { return NextResponse.json({error:"Agent could not be saved. Verify the D1 migration."},{status:503}); }
}
