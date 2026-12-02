# J-ROC AI Command Center

Cloudflare-first, phone-first AI operations workspace for projects, tasks, agents, workflows, AI Desk and provider connections. Supabase has been removed from the application dependencies and runtime.

## Stack
- Next.js + React UI, deployed to Cloudflare Workers with OpenNext.
- Cloudflare D1 for persistent relational data.
- Cloudflare R2 for uploaded assets.
- Cloudflare Access for identity and administrator protection.
- OpenRouter for model routing.

## Cloudflare setup
1. Create a D1 database named `jroc-os-db` in Cloudflare.
2. Copy its database ID into `wrangler.toml` at the `database_id` field.
3. Run `npx wrangler d1 migrations apply jroc-os-db --remote`.
4. Create an R2 bucket named `jroc-os-assets`.
5. Add the `OPENROUTER_API_KEY` Worker secret with `npx wrangler secret put OPENROUTER_API_KEY`.
6. Install dependencies and deploy: `npm install`, `npm run cf:deploy`.
7. Configure Cloudflare Access to protect the deployed hostname. Restrict access to your own email identity. The app trusts the Access-authenticated email header only when Access is actually enabled at the Cloudflare edge.

## Local development
- Install Node.js 20.9+.
- Copy `.dev.vars.example` to `.dev.vars` and add your OpenRouter key.
- Run `npm install` and `npm run dev` for the Next.js UI. Cloudflare bindings are available with `npm run cf:preview`.

## API
- `GET /api/health` reports service configuration.
- `POST /api/ai` sends a prompt to OpenRouter.
- `GET/POST /api/projects` reads and creates D1 projects.
- `GET/POST /api/tasks` reads and creates D1 tasks.

## Security
Never commit API keys. Store provider credentials as encrypted Cloudflare Worker secrets. Cloudflare Access is the authentication boundary; do not expose the Worker publicly without an Access application and an allow policy. Do not use a client-supplied email as identity.
