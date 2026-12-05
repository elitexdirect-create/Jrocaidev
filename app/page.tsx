"use client";
import { useCallback, useEffect, useState } from "react";
import { Activity, Bot, Boxes, BrainCircuit, ChevronRight, Database, FolderKanban, Gauge, KeyRound, LayoutDashboard, Menu, Plus, Radio, Settings, ShieldCheck, Sparkles, Workflow, X, ListTodo } from "lucide-react";

type Project = { id:string; name:string; description:string; status:string };
type Task = { id:string; title:string; description:string; status:string; priority:string; project_id?:string|null };
type Agent = { id:string; name:string; role:string; description:string; status:string; provider?:string|null; model?:string|null };
type Flow = { id:string; name:string; description:string; status:string; definition:string };
type Health = { status:string; services:Record<string,string> };

const nav = [
  ["Overview",LayoutDashboard],["Projects",FolderKanban],["Tasks",ListTodo],
  ["AI Workforce",Bot],["Workflows",Workflow],["AI Desk",BrainCircuit],
  ["API Connections",KeyRound],["Database",Database],["Settings",Settings]
] as const;

export default function Home(){
  const [active,setActive]=useState("Overview");
  const [mobile,setMobile]=useState(false);
  const [projects,setProjects]=useState<Project[]>([]);
  const [tasks,setTasks]=useState<Task[]>([]);
  const [agents,setAgents]=useState<Agent[]>([]);
  const [workflows,setWorkflows]=useState<Flow[]>([]);
  const [health,setHealth]=useState<Health|null>(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [prompt,setPrompt]=useState("");
  const [reply,setReply]=useState("");
  const [name,setName]=useState("");
  const [description,setDescription]=useState("");
  const [role,setRole]=useState("Operations");
  const [priority,setPriority]=useState("medium");

  const load=useCallback(async()=>{
    setError("");
    const [p,t,a,w,h]=await Promise.all([
      fetch("/api/projects").then(r=>r.ok?r.json():Promise.reject(new Error("Projects: "+r.status))),
      fetch("/api/tasks").then(r=>r.ok?r.json():Promise.reject(new Error("Tasks: "+r.status))),
      fetch("/api/agents").then(r=>r.ok?r.json():Promise.reject(new Error("Agents: "+r.status))),
      fetch("/api/workflows").then(r=>r.ok?r.json():Promise.reject(new Error("Workflows: "+r.status))),
      fetch("/api/health").then(r=>r.json())
    ]);
    setProjects(p.projects||[]);setTasks(t.tasks||[]);setAgents(a.agents||[]);setWorkflows(w.workflows||[]);setHealth(h);
  },[]);

  useEffect(()=>{load().catch(e=>setError(e instanceof Error?e.message:"Unable to load workspace data."));},[load]);

  async function createRecord(path:string,payload:Record<string,unknown>){
    setBusy(true);setError("");
    try{
      const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await r.json();
      if(!r.ok)throw new Error(data.error||"Save failed.");
      setName("");setDescription("");await load();
    }catch(e){setError(e instanceof Error?e.message:"Save failed.");}
    finally{setBusy(false);}
  }

  async function ask(){
    if(!prompt.trim())return;
    setBusy(true);setReply("");setError("");
    try{
      const r=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:prompt})});
      const data=await r.json();if(!r.ok)throw new Error(data.error||"AI request failed.");
      setReply(data.reply||"No response returned.");
    }catch(e){setError(e instanceof Error?e.message:"AI request failed.");}
    finally{setBusy(false);}
  }

  const title=active==="Overview"?"Your AI operations,":active;
  return <main className="shell">
    <aside className={mobile?"sidebar show":"sidebar"}>
      <div className="brand"><div className="brandmark">J</div><div><b>J-ROC AI</b><small>COMMAND CENTER</small></div><button className="close" onClick={()=>setMobile(false)}><X size={18}/></button></div>
      <div className="workspace"><span className="dot"/> CLOUD WORKSPACE <span className="pill">V2</span></div>
      <nav>{nav.map(([label,Icon])=><button key={label} onClick={()=>{setActive(label);setMobile(false)}} className={active===label?"navitem selected":"navitem"}><Icon size={18}/>{label}{label==="AI Desk"&&<span className="new">AI</span>}</button>)}</nav>
      <div className="sidebottom"><div className="secure"><ShieldCheck size={17}/><span><b>Access protected APIs</b><small>Cloudflare Access JWT</small></span></div><small>J-ROC OS · BUILD 2.1</small></div>
    </aside>
    <section className="main">
      <header><button className="menubtn" onClick={()=>setMobile(!mobile)}><Menu/></button><div className="crumb">J-ROC OS <ChevronRight size={14}/><b>{active}</b></div><div className="headright"><span className="status"><i/> {health?.status==="ready"?"SERVICES READY":"SETUP REQUIRED"}</span><div className="avatar">JR</div></div></header>
      <div className="content">
        <div className="welcome"><div><div className="eyebrow">JUMPSTART • REVENUE • OPTIMIZE • CONVERT</div><h1>{title}</h1><p>One command center for projects, agents, workflows and growth.</p></div><button className="primary" onClick={()=>setActive("AI Desk")}><Sparkles size={16}/> Open AI Desk</button></div>
        {error&&<div className="notice error">{error} <button onClick={()=>load()}>Retry</button></div>}
        {active==="Overview"&&<>
          <div className="stats">
            <Stat icon={<FolderKanban/>} label="PROJECTS" value={String(projects.length)} note="Persisted in D1"/>
            <Stat icon={<ListTodo/>} label="TASKS" value={String(tasks.length)} note="Workspace tasks"/>
            <Stat icon={<Bot/>} label="AI WORKERS" value={String(agents.length)} note="Configured records"/>
            <Stat icon={<Gauge/>} label="WORKFLOWS" value={String(workflows.length)} note="Saved definitions"/>
          </div>
          <div className="grid">
            <div className="panel hero"><div className="paneltop"><span className="eyebrow">COMMAND INTERFACE</span><span className="live"><i/> CONNECTED UI</span></div><div className="orb"><div><BrainCircuit size={34}/><b>J-ROC</b><small>AI COMMAND</small></div></div><h2>What are we building today?</h2><p>Send a request to your configured OpenRouter model.</p><div className="ask"><input value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&ask()} placeholder="Describe a task or project..."/><button onClick={ask} disabled={busy}><Sparkles size={17}/>{busy?"Working":"Run command"}</button></div>{reply&&<div className="reply">{reply}</div>}</div>
            <div className="panel"><div className="paneltop"><h3>Service health</h3><span className="muted">LIVE CHECK</span></div>{Object.entries(health?.services||{}).map(([k,v])=><Connection key={k} name={k} detail="Cloudflare runtime service" state={v}/>)}</div>
          </div>
          <div className="panel quick"><div><h3>Build your workspace</h3><p>Create a project, task, AI worker record or workflow definition.</p></div><div className="quickactions"><button onClick={()=>setActive("Projects")}><Plus size={16}/> New project</button><button onClick={()=>setActive("Tasks")}><ListTodo size={16}/> New task</button><button onClick={()=>setActive("AI Workforce")}><Bot size={16}/> Add worker</button><button onClick={()=>setActive("Workflows")}><Workflow size={16}/> New workflow</button></div></div>
        </>}
        {active==="Projects"&&<Module title="Projects" description="Create and track projects stored in Cloudflare D1." onSubmit={()=>createRecord("/api/projects",{name,description})} name={name} setName={setName} recordDescription={description} setDescription={setDescription} busy={busy} records={projects.map(p=>({title:p.name,subtitle:p.description||"No description",state:p.status}))} />}
        {active==="Tasks"&&<div className="panel modulewide"><h2>Tasks</h2><p>Create tasks and associate them with an existing project.</p><form className="recordform" onSubmit={e=>{e.preventDefault();createRecord("/api/tasks",{title:name,description,priority});}}><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Task title"/><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description"/><select value={priority} onChange={e=>setPriority(e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select><button className="primary" disabled={busy}><Plus size={15}/> Create task</button></form><RecordList records={tasks.map(t=>({title:t.title,subtitle:t.description||"No description",state:t.status+" · "+t.priority}))}/></div>}
        {active==="AI Workforce"&&<Module title="AI Workforce" description="Save AI worker profiles. These records do not run autonomous jobs yet." onSubmit={()=>createRecord("/api/agents",{name,role,description})} name={name} setName={setName} recordDescription={description} setDescription={setDescription} busy={busy} extra={<select value={role} onChange={e=>setRole(e.target.value)}><option>Operations</option><option>AI SDR</option><option>Setter</option><option>Support</option><option>QA Manager</option><option>Reporting Analyst</option></select>} records={agents.map(a=>({title:a.name,subtitle:a.role+" · "+(a.description||"No description"),state:a.status}))}/>}
        {active==="Workflows"&&<Module title="Workflows" description="Store workflow definitions. Execution engine is not enabled in this build." onSubmit={()=>createRecord("/api/workflows",{name,description,definition:{steps:[]}})} name={name} setName={setName} recordDescription={description} setDescription={setDescription} busy={busy} records={workflows.map(w=>({title:w.name,subtitle:w.description||"Definition saved",state:w.status}))}/>}
        {active==="AI Desk"&&<div className="panel modulewide"><h2>AI Desk</h2><p>Send a prompt through the configured OpenRouter connection. The AI service cannot operate external systems unless an execution tool is explicitly connected.</p><div className="ask"><input value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&ask()} placeholder="Ask J-ROC AI..."/><button onClick={ask} disabled={busy}><Sparkles size={16}/>{busy?"Working":"Send"}</button></div>{reply&&<div className="reply">{reply}</div>}</div>}
        {active==="API Connections"&&<div className="panel modulewide"><h2>API Connections</h2><p>Provider credentials are configured as Cloudflare Worker secrets and variables, not stored in the browser.</p><RecordList records={[{title:"OpenRouter",subtitle:"Set OPENROUTER_API_KEY as a Worker secret.",state:health?.services?.ai||"unknown"},{title:"Cloudflare Access",subtitle:"Set CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD.",state:health?.services?.identity||"unknown"},{title:"Cloudflare D1",subtitle:"Bind DB and apply migrations/0001_initial.sql.",state:health?.services?.database||"unknown"},{title:"Cloudflare R2",subtitle:"Bind ASSETS_BUCKET to jroc-os-assets.",state:health?.services?.objectStorage||"unknown"}]}/></div>}
        {active==="Database"&&<div className="panel modulewide"><h2>Database status</h2><p>Persistent records are stored in Cloudflare D1 after the database is provisioned and migration is applied.</p><RecordList records={Object.entries(health?.services||{}).map(([k,v])=>({title:k,subtitle:"Cloudflare runtime binding/configuration",state:v}))}/></div>}
        {active==="Settings"&&<div className="panel modulewide"><h2>Workspace settings</h2><p>Authentication and secrets are managed in Cloudflare. Do not paste API keys into this page or commit them to GitHub.</p><button className="secondary" onClick={()=>load()}>Refresh service status</button></div>}
        <footer><span>J-ROC AI · ONE PLATFORM. UNLIMITED GROWTH.</span><span><Radio size={13}/> CLOUD WORKSPACE · BUILD 2.1</span></footer>
      </div>
    </section>
  </main>;
}

function Stat({icon,label,value,note}:{icon:React.ReactNode,label:string,value:string,note:string}){return <div className="stat"><div className="staticon">{icon}</div><div className="statlabel">{label}</div><strong>{value}</strong><small>{note}</small></div>}
function Connection({name,detail,state}:{name:string,detail:string,state:string}){return <div className="connection"><div className="connicon"><Activity size={17}/></div><div className="conntext"><b>{name}</b><small>{detail}</small></div><span className="connstate">{state}</span></div>}
function RecordList({records}:{records:{title:string;subtitle:string;state:string}[]}){return <div className="recordlist">{records.length?records.map((r,i)=><div className="record" key={i}><div><b>{r.title}</b><small>{r.subtitle}</small></div><span>{r.state}</span></div>):<p className="empty">No records yet. Create the first one above.</p>}</div>}
function Module({title,description,onSubmit,name,setName,recordDescription:detail,setDescription,busy,records,extra}:{title:string;description:string;onSubmit:()=>void;name:string;setName:(v:string)=>void;recordDescription:string;setDescription:(v:string)=>void;busy:boolean;records:{title:string;subtitle:string;state:string}[];extra?:React.ReactNode}){
 return <div className="panel modulewide"><h2>{title}</h2><p>{description}</p><form className="recordform" onSubmit={e=>{e.preventDefault();onSubmit();}}><input required value={name} onChange={e=>setName(e.target.value)} placeholder={title==="Projects"?"Project name":title==="Workflows"?"Workflow name":"Worker name"}/><input value={detail} onChange={e=>setDescription(e.target.value)} placeholder="Description"/>{extra}<button className="primary" disabled={busy}><Plus size={15}/> {busy?"Saving":"Create"}</button></form><RecordList records={records}/></div>;
}
