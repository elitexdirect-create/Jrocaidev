import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    const {env}=await getCloudflareContext({async:true});
    const email=await getAccessIdentity(req,env);
    if(!email)return NextResponse.json({error:"Valid Cloudflare Access session required."},{status:401});
    const {results}=await env.DB.prepare("SELECT id,name,description,definition,status,created_at,updated_at FROM workflows WHERE owner_email=? ORDER BY created_at DESC").bind(email).all();
    return NextResponse.json({workflows:results});
  } catch { return NextResponse.json({error:"Workflow service unavailable. Verify the D1 migration."},{status:503}); }
}
export async function POST(req: Request) {
  try {
    const {env}=await getCloudflareContext({async:true});
    const email=await getAccessIdentity(req,env);
    if(!email)return NextResponse.json({error:"Valid Cloudflare Access session required."},{status:401});
    const body=await req.json() as {name?:string;description?:string;definition?:unknown};
    const name=body.name?.trim();
    if(!name)return NextResponse.json({error:"Workflow name is required."},{status:400});
    const definition=JSON.stringify(body.definition??{});
    if(definition.length>20000)return NextResponse.json({error:"Workflow definition exceeds 20 KB."},{status:413});
    const id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO workflows(id,owner_email,name,description,definition,status,created_at,updated_at) VALUES(?,?,?,?,?,'draft',unixepoch(),unixepoch())").bind(id,email,name.slice(0,120),(body.description||"").slice(0,2000),definition).run();
    return NextResponse.json({workflow:{id,name,status:"draft"}},{status:201});
  } catch { return NextResponse.json({error:"Workflow could not be saved. Verify the D1 migration."},{status:503}); }
}
