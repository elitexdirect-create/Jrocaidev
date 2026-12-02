"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity, Bot, BrainCircuit, ChevronRight, Database, FolderKanban, Gauge,
  KeyRound, LayoutDashboard, Menu, Plus, Radio, Settings, ShieldCheck,
  Sparkles, Workflow, X, ListTodo, RefreshCw
} from "lucide-react";

type Project = { id: string; name: string; description?: string; status: string; created_at?: number };
type Task = { id: string; title: string; description?: string; status: string; priority: string; project_id?: string | null };

const nav = [
  ["Overview", LayoutDashboard], ["Projects", FolderKanban], ["Tasks", ListTodo],
  ["AI Workforce", Bot], ["Workflows", Workflow], ["AI Desk", BrainCircuit],
  ["API Connections", KeyRound], ["Database", Database], ["Settings", Settings]
] as const;

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [mobile, setMobile] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [notice, setNotice] = useState("");
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setNotice("");
    try {
      const [p, t, h] = await Promise.all([
        fetch("/api/projects", { cache: "no-store" }),
        fetch("/api/tasks", { cache: "no-store" }),
        fetch("/api/health", { cache: "no-store" })
      ]);
      const pj = await p.json();
      const tj = await t.json();
      const hj = await h.json();
      if (p.ok) setProjects(pj.projects || []);
      else setNotice(pj.error || "Projects could not be loaded.");
      if (t.ok) setTasks(tj.tasks || []);
      else if (p.ok) setNotice(tj.error || "Tasks could not be loaded.");
      setHealth(hj);
    } catch {
      setNotice("Could not reach J-ROC services. Check the Cloudflare deployment and Access configuration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function ask() {
    if (!prompt.trim()) return;
    setBusy(true); setReply("");
    try {
      const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: prompt }) });
      const j = await r.json();
      setReply(j.reply || j.error || "No response returned.");
    } catch {
      setReply("Could not reach the AI service. Add OPENROUTER_API_KEY as a Cloudflare Worker secret.");
    } finally { setBusy(false); }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!projectName.trim()) return;
    setNotice("");
    try {
      const r = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: projectName, description: projectDescription }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Project could not be created.");
      setProjectName(""); setProjectDescription(""); setNotice("Project created."); await loadData();
    } catch (e) { setNotice(e instanceof Error ? e.message : "Project could not be created."); }
  }

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    setNotice("");
    try {
      const r = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: taskTitle, description: taskDescription, priority: taskPriority }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Task could not be created.");
      setTaskTitle(""); setTaskDescription(""); setTaskPriority("medium"); setNotice("Task created."); await loadData();
    } catch (e) { setNotice(e instanceof Error ? e.message : "Task could not be created."); }
  }

  return <main className="shell">
    <aside className={mobile ? "sidebar show" : "sidebar"}>
      <div className="brand"><div className="brandmark">J</div><div><b>J-ROC AI</b><small>COMMAND CENTER</small></div><button className="close" onClick={() => setMobile(false)}><X size={18}/></button></div>
      <div className="workspace"><span className="dot"/> CLOUDFLARE WORKSPACE <span className="pill">V2</span></div>
      <nav>{nav.map(([name, Icon]) => <button key={name} onClick={() => { setActive(name); setMobile(false); setNotice(""); }} className={active === name ? "navitem selected" : "navitem"}><Icon size={18}/>{name}{name === "AI Desk" && <span className="new">AI</span>}</button>)}</nav>
      <div className="sidebottom"><div className="secure"><ShieldCheck size={17}/><span><b>Cloudflare Access</b><small>Identity protection at edge</small></span></div><small>J-ROC OS · CLOUDFLARE BUILD</small></div>
    </aside>
    <section className="main">
      <header><button className="menubtn" onClick={() => setMobile(!mobile)}><Menu/></button><div className="crumb">J-ROC OS <ChevronRight size={14}/><b>{active}</b></div><div className="headright"><span className="status"><i/> {health?.status === "online" ? "SYSTEM ONLINE" : "CHECKING SYSTEM"}</span><div className="avatar">JR</div></div></header>
      <div className="content">
        <div className="welcome"><div><div className="eyebrow">JUMPSTART • REVENUE • OPTIMIZE • CONVERT</div><h1>{active === "Overview" ? "Your AI operations," : active}</h1><p>{active === "Overview" ? "One command center for projects, tasks, agents, workflows and growth." : "Manage your " + active.toLowerCase() + " from one operating workspace."}</p></div><button className="primary" onClick={() => setActive("AI Desk")}><Sparkles size={16}/> Open AI Desk</button></div>

        {notice && <div className="reply" role="status">{notice}</div>}

        {active === "Overview" && <>
          <div className="stats">
            <Stat icon={<FolderKanban/>} label="ACTIVE PROJECTS" value={String(projects.filter(p => p.status === "active").length)} note="Saved in Cloudflare D1"/>
            <Stat icon={<ListTodo/>} label="OPEN TASKS" value={String(tasks.filter(t => t.status !== "done").length)} note="Tracked in your workspace"/>
            <Stat icon={<Bot/>} label="AI WORKERS" value="0" note="Ready to configure"/>
            <Stat icon={<Gauge/>} label="SYSTEM HEALTH" value={health?.status === "online" ? "Online" : "Check"} note="Cloudflare service status"/>
          </div>
          <div className="grid">
            <div className="panel hero"><div className="paneltop"><span className="eyebrow">COMMAND INTERFACE</span><span className="live"><i/> READY</span></div><div className="orb"><div><BrainCircuit size={34}/><b>J-ROC</b><small>AI COMMAND</small></div></div><h2>What are we building today?</h2><p>Give the command center a goal. OpenRouter powers live model responses when its Worker secret is configured.</p><div className="ask"><input value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => e.key === "Enter" && ask()} placeholder="Describe a task or project..."/><button onClick={ask} disabled={busy}><Sparkles size={17}/>{busy ? "Working" : "Run command"}</button></div>{reply && <div className="reply">{reply}</div>}</div>
            <div className="panel"><div className="paneltop"><h3>System connections</h3><span className="muted">STATUS</span></div><Connection name="Cloudflare D1" detail="Workspace database" state={health?.cloudflare?.d1 || "Not checked"}/><Connection name="Cloudflare R2" detail="File and asset storage" state={health?.cloudflare?.r2 || "Not checked"}/><Connection name="OpenRouter" detail="AI model gateway" state={health?.aiConfigured ? "Configured" : "Secret required"}/><button className="textbutton" onClick={() => setActive("API Connections")}>Configure connections <ChevronRight size={15}/></button></div>
          </div>
          <div className="panel quick"><div><h3>Build your workspace</h3><p>Create projects and tasks, then expand into agents and automated workflows.</p></div><div className="quickactions"><button onClick={() => setActive("Projects")}><Plus size={16}/> New project</button><button onClick={() => setActive("Tasks")}><ListTodo size={16}/> New task</button><button onClick={() => setActive("AI Workforce")}><Bot size={16}/> Configure workers</button></div></div>
        </>}

        {active === "Projects" && <div className="panel moduledata"><h2>Projects</h2><p>Create and track projects stored in your own Cloudflare D1 database.</p><form className="dataform" onSubmit={createProject}><input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Project name" required/><input value={projectDescription} onChange={e => setProjectDescription(e.target.value)} placeholder="Short description (optional)"/><button className="primary" type="submit"><Plus size={16}/> Create project</button></form><div className="dataheading"><b>Your projects</b><button className="secondary" onClick={loadData}><RefreshCw size={14}/> Refresh</button></div>{projects.length ? projects.map(p => <div className="datarow" key={p.id}><div><b>{p.name}</b><small>{p.description || "No description"}</small></div><span className="connstate">{p.status}</span></div>) : <p className="empty">No projects yet. Create your first project above.</p>}</div>}

        {active === "Tasks" && <div className="panel moduledata"><h2>Tasks</h2><p>Create and track work items in Cloudflare D1.</p><form className="dataform" onSubmit={createTask}><input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="Task title" required/><input value={taskDescription} onChange={e => setTaskDescription(e.target.value)} placeholder="Description (optional)"/><select value={taskPriority} onChange={e => setTaskPriority(e.target.value)}><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select><button className="primary" type="submit"><Plus size={16}/> Add task</button></form><div className="dataheading"><b>Your tasks</b><button className="secondary" onClick={loadData}><RefreshCw size={14}/> Refresh</button></div>{tasks.length ? tasks.map(t => <div className="datarow" key={t.id}><div><b>{t.title}</b><small>{t.description || "No description"} · {t.priority} priority</small></div><span className="connstate">{t.status.replace("_"," ")}</span></div>) : <p className="empty">No tasks yet. Add your first task above.</p>}</div>}

        {active === "AI Desk" && <div className="panel moduledata"><h2>AI Desk</h2><p>Send a request through your configured OpenRouter model.</p><div className="ask"><input value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => e.key === "Enter" && ask()} placeholder="Ask J-ROC AI to plan, write, analyze..."/><button onClick={ask} disabled={busy}><Sparkles size={16}/>{busy ? "Working" : "Send"}</button></div>{reply && <div className="reply">{reply}</div>}<p className="empty">AI responses are enabled after OPENROUTER_API_KEY is saved as a Cloudflare Worker secret.</p></div>}

        {active !== "Overview" && active !== "Projects" && active !== "Tasks" && active !== "AI Desk" && <div className="panel module"><div className="moduleicon"><Activity size={25}/></div><h2>{active}</h2><p>{active === "API Connections" ? "Connect OpenRouter through a server-side Cloudflare Worker secret. D1 and R2 are configured through Wrangler bindings. Do not paste API keys into the browser or GitHub source." : "This module is part of the J-ROC workspace foundation. Its dedicated management interface is the next build phase."}</p><div className="moduleactions"><button className="primary" onClick={loadData}><RefreshCw size={16}/> Check services</button><button className="secondary" onClick={() => setActive("Overview")}>Back to overview</button></div></div>}

        <footer><span>J-ROC AI · ONE PLATFORM. UNLIMITED GROWTH.</span><span><Radio size={13}/> CLOUDFLARE WORKERS · D1 · R2</span></footer>
      </div>
    </section>
  </main>;
}

function Stat({icon,label,value,note}:{icon:React.ReactNode,label:string,value:string,note:string}) {
  return <div className="stat"><div className="staticon">{icon}</div><div className="statlabel">{label}</div><strong>{value}</strong><small>{note}</small></div>;
}
function Connection({name,detail,state}:{name:string,detail:string,state:string}) {
  return <div className="connection"><div className="connicon"><Activity size={17}/></div><div className="conntext"><b>{name}</b><small>{detail}</small></div><span className="connstate">{state}</span></div>;
}
