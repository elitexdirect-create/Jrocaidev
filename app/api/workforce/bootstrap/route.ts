import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAccessIdentity } from "@/lib/auth/cloudflare-access";
export const dynamic = "force-dynamic";
const templates = [
 {name:"J-ROC System Healer",role:"System Healer",description:"Diagnose service health, classify failures, prioritize safe remediation, and provide verification and rollback steps. Never claim a repair was applied without confirmation."},
 {name:"J-ROC Code Fixer",role:"Code Fixer",description:"Analyze source code and build errors, identify root causes, propose minimal reviewable patches, and specify tests. Never deploy or merge code autonomously."},
 {name:"J-ROC Swarm Coordinator",role:"Swarm Coordinator",description:"Break a task into bounded workstreams, delegate analysis to specialized J-ROC workers, consolidate findings, and produce a prioritized execution plan. Do not claim external actions."}
];
export async function POST(req:Request){
 try{
  const {env}=await getCloudflareContext({async:true});
  const email=await getAccessIdentity(req,env);
  if(!email)return NextResponse.json({error:"Valid Cloudflare Access session required."},{status:401});
  const db=(env as unknown as {DB:{prepare:(sql:string)=>{bind:(...v:unknown[])=>{first:<T>()=>Promise<T|null>;run:()=>Promise<unknown>}}}}).DB;
  const workers=[];
  for(const t of templates){
   const found=await db.prepare("SELECT id FROM agents WHERE owner_email=? AND name=? LIMIT 1").bind(email,t.name).first<{id:string}>();
   if(found){workers.push({id:found.id,name:t.name,created:false});continue;}
   const id=crypto.randomUUID();
   await db.prepare("INSERT INTO agents(id,owner_email,name,role,description,provider,model,status,created_at,updated_at) VALUES(?,?,?,?,?,'openrouter',NULL,'active',unixepoch(),unixepoch())").bind(id,email,t.name,t.role,t.description).run();
   workers.push({id,name:t.name,created:true});
  }
  return NextResponse.json({workers,status:"provisioned"});
 }catch{return NextResponse.json({error:"Workforce bootstrap failed. Confirm D1 migration and bindings."},{status:503});}
}
