# J-ROC AI Command Center

Phone-first operations dashboard for projects, tasks, AI workforce, workflows, AI Desk, API connections, and workspace data.

## Run locally
- Install Node.js 20.9+.
- Run `npm install`, then `npm run dev`.
- Copy `.env.example` to `.env.local` and fill in service credentials.

## Deploy
Import this repository into Vercel and deploy as a Next.js app. Add environment variables in the hosting dashboard. Never commit secrets.

## Services
- Supabase: database and authentication. Apply `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor after creating a project.
- OpenRouter: AI model gateway. Add `OPENROUTER_API_KEY` server-side. The AI endpoint is `/api/ai`.
- Health check: `/api/health`.

## Current scope
The dashboard UI, health endpoint, AI gateway endpoint, Supabase server client helper, and initial database migration are scaffolded. Project/task/agent/workflow CRUD, login screens, encrypted key vault, and autonomous tool execution remain to be implemented. Do not treat the scaffold as production-ready until configured and tested.
