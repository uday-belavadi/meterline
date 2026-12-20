# Meterline — LLM Cost Optimizer
Free, no-login web app: describe your LLM workload, get an instant cost
breakdown (current spend, cheaper models meeting your quality bar, missed
pricing levers, monthly/annual savings), save the report by email, share it
via a public URL. Built for the Credex Web Development Intern assignment
(fictional company: Meterline).
**Live URL:** TODO deploy (Vercel/Netlify/Cloudflare Pages) — add here Day 2.
**Screenshots / demo video:** TODO add 3+ screenshots + demo link before submission.
## Quick start
```bash
npm install
npm run dev
npm test
npm run build
```
Env vars: none needed for Day 1 core. Later: `LLM_API_KEY` (server-only),
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `RESEND_API_KEY` — never commit secrets.
## Decisions (trade-offs)
1. React+Vite+TypeScript over Next.js: faster Day-1 start; shareable URLs/OG
   images will need a serverless function — accepted, added Day 3.
2. Deterministic cost engine, LLM only for plain-English intake: numbers must
   be auditable, not hallucinated.
3. Lever order downgrade→caching→batch→routing→committed, each on remaining
   cost, to avoid double-counting.
4. Routing assumes 70% of non-frontier traffic is simple enough for small
   tier — stated openly, tunable.
5. Committed capacity modelled as flat 20% off list, per brief.
