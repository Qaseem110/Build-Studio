# Build Studio
A deployable personal AI website-builder MVP. Next.js App Router, OpenAI Responses API, browser-local projects, editable files, sandboxed preview, responsive preview sizes, snapshots, JSON and standalone HTML export.

## Vercel
1. Upload the contents of this folder to a GitHub repository (package.json must be at root).
2. Import repository in Vercel as Next.js. Add environment variables OPENAI_API_KEY, STUDIO_PASSWORD (a long random password), and optionally OPENAI_MODEL (default gpt-5-mini; choose a model available to your API account supporting structured outputs).
3. Deploy. Open Settings in the app and enter your studio password. Submit a prompt.

## Local development
npm install; copy .env.example to .env.local and fill values; npm run dev.

## Limits
Personal MVP, not a production multi-tenant SaaS. No account system, database persistence, GitHub sync, terminal, automated tests, package execution or external deployment automation. Generated projects are flat HTML/CSS/JS files, not full-stack React projects. Preview is sandboxed with scripts only; external network requests by generated code are possible, so inspect untrusted output and never insert secrets. Export JSON is a backup (no import yet); HTML export combines linked local CSS/JS into a standalone file. Project state stays in browser localStorage. API calls are password protected but no distributed rate limit; keep private and set OpenAI project budgets/alerts. Vercel function duration and model output/context limits apply. No API key is included. Live API and deployment need your credentials and account. 
