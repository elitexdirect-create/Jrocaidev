# J-ROC AI Command Center

Cloudflare-first operations workspace for projects, tasks, AI Desk, workforce planning, and workflow management.

## Architecture

- Next.js 15 and React 19, adapted to Cloudflare Workers with OpenNext.
- Cloudflare D1 for persistent project, task, agent, workflow, and activity data.
- Cloudflare R2 for object storage.
- Cloudflare Access for identity, with API-side JWT signature, issuer, and audience verification.
- OpenRouter for AI model routing.

## Required Cloudflare configuration

This repository does not provision account resources. An administrator must:

1. Create a D1 database named jroc-os-db and replace the placeholder database_id in wrangler.toml.
2. Apply migrations with: npx wrangler d1 migrations apply jroc-os-db --remote
3. Create the R2 bucket jroc-os-assets.
4. Configure a Cloudflare Access self-hosted application for every hostname serving this Worker. Protect both the custom domain and workers.dev hostname if workers.dev remains enabled.
5. Set Worker variables CF_ACCESS_TEAM_DOMAIN and CF_ACCESS_AUD using the Access team domain and application's AUD tag.
6. Add OPENROUTER_API_KEY as a Worker secret. OPENROUTER_MODEL is configurable; the default is openai/gpt-4o-mini.
7. Configure Workers Builds to install dependencies and run npm run cf:build. GitHub Actions also runs this build for pushes and pull requests.

## Local development

Use Node.js 22 or later. Copy .env.example to .env.local for local AI testing, run npm install, then npm run dev. Cloudflare bindings and protected APIs require a Workers runtime preview and valid Access configuration.

## API surface

- GET /api/health reports D1, R2, Access, and AI configuration. It returns 503 while required services are missing.
- POST /api/ai sends prompts to OpenRouter when its Worker secret is configured.
- GET/POST /api/projects provides owner-scoped project persistence.
- GET/POST /api/tasks provides owner-scoped task persistence and validates project ownership.
- GET/POST /api/agents provides owner-scoped AI worker configuration records.
- GET/POST /api/workflows provides owner-scoped workflow definition storage. It stores definitions; it does not yet execute workflow steps.

## Security

API routes verify Cf-Access-Jwt-Assertion against the configured Cloudflare Access JWKS, issuer, and audience. They do not trust a client-supplied email or the identity header alone. Keep API keys in Worker secrets and never commit .env files. Cloudflare Access must protect every reachable hostname; application JWT verification is defense in depth, not a replacement for the edge access policy.

## Implementation status

The repository includes the command-center UI, AI endpoint, health endpoint, and D1-backed APIs for projects, tasks, agent records, and workflow definitions. Workflow execution, CRM, billing, marketplace transactions, proposal generation, and full administrative controls are not implemented yet. Production deployment is blocked until the D1 database ID, R2 bucket, Access settings, and OpenRouter secret are configured in Cloudflare.
