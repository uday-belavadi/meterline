# Meterline — LLM Cost Optimizer

**What:** A free, no-login web app that shows a team what its LLM workload
should cost. Describe the workload in plain English (or use the form) and get
an instant breakdown: current monthly spend, a cheaper model that still meets
your quality bar, savings from prompt caching, batch pricing, routing and
committed capacity, monthly/annual savings, and a shareable report link.

**Who:** Founders and engineers paying for LLM APIs who suspect they are
overpaying but cannot tell by how much. Built for the Credex Web Development
Intern assignment (fictional company "Meterline").

**Live URL:** TODO — deploy to Vercel and paste the URL here before submitting.
**Repo:** https://github.com/uday-rgb1/meterline
**Screenshots:** TODO — add 3+ screenshots (intake, form, results) + demo video
link before submitting. (Not faked here; they must show the real deployed app.)

## Quick start
```bash
npm install
npm run dev      # local dev
npm test         # 14 tests: cost engine, parser, validation, share/lead
npm run build    # typecheck + production build
```

## Environment variables
Copy `.env.example`. All optional — the app works with none of them:
- `GEMINI_API_KEY` or `OPENAI_API_KEY` (server-only, Vercel env): enables the
  AI plain-English parser at `api/parse.ts`. Without a key, a deterministic
  client-side heuristic parser is used and the UI says so.
- `LLM_DAILY_CAP` (default 200): daily AI-parse request cap (spend guard).
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`: optional lead storage into a
  Supabase `leads` table (insert-only RLS). Without them, leads are stored in
  the visitor's localStorage only, and the UI says exactly that.

## How it works
1. Intake: free text → serverless LLM call with JSON-schema output, validated
   server- and client-side; on any failure, heuristic parser fallback.
   Inferred fields are marked for review/editing before you trust numbers.
2. Cost engine (`src/costEngine.ts`): deterministic code only — the LLM never
   computes money. Levers apply in order (downgrade → caching → batch →
   routing → committed 20%), each to the remaining cost: no double-counting.
3. Results: headline spend/savings, per-line reason, top-3 model comparison,
   lever chart, honest states (>$1,000/mo saved → talk to Meterline;
   <$50/mo → "already efficient", price-drop list).
4. Share: report state URL-encoded in `?r=` (workload numbers only — never
   email/company), saved reports in localStorage, dynamic OG image at
   `api/og.ts` on Vercel.

## Decisions (trade-offs)
1. **React + TypeScript + Vite, no Next.js.** I know React best; Vite keeps
   the bundle small (Lighthouse) and Vercel serverless functions cover the
   only backend need. Trade-off: no SSR, so OG tags are static + an SVG
   endpoint instead of per-report server rendering.
2. **Deterministic engine, LLM only for parsing.** Money math must be
   auditable and testable; an LLM doing arithmetic would be neither.
   Trade-off: model tiers are my judgement (MODEL_TIERS.md), not learned.
3. **URL-encoded share links instead of a database.** Zero backend, works
   offline, nothing to leak. Trade-off: long URLs, no analytics on shares,
   no revocation. Supabase is wired as the upgrade path for leads.
4. **Heuristic parser fallback.** The app must never dead-end when the LLM
   key/cap/quota fails. Trade-off: regex parsing is brittle — mitigated by
   marking inferred fields and always showing the editable form.
5. **CSS bar chart, no chart library.** Keeps JS ~165KB and accessibility
   simple. Trade-off: less polish than a real charting lib.
