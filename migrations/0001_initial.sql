CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','completed','archived')),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS projects_owner_created_idx ON projects(owner_email, created_at DESC);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, project_id TEXT,
  title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in_progress','done','blocked')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high','urgent')),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS tasks_owner_created_idx ON tasks(owner_email, created_at DESC);
CREATE INDEX IF NOT EXISTS tasks_project_idx ON tasks(project_id);

CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '', provider TEXT, model TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused')),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS agents_owner_idx ON agents(owner_email);

CREATE TABLE IF NOT EXISTS workflows (
  id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '', definition TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused')),
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS workflows_owner_idx ON workflows(owner_email);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY, owner_email TEXT NOT NULL, action TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS activity_owner_created_idx ON activity_logs(owner_email, created_at DESC);
