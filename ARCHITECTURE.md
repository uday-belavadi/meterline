# Architecture

```mermaid
flowchart LR
  U[Visitor] -->|plain English| UI[React app]
  UI -->|POST /api/parse| API[Vercel serverless]
  API -->|key in env only| LLM[Gemini / OpenAI]
  API -->|validated JSON| UI
  UI -->|fallback| HEU[Heuristic parser]
  UI --> ENG[Deterministic cost engine]
  ENG --> RES[Results + lever chart]
  RES -->|?r= encoded state| SHARE[Shareable URL]
  RES -->|email after results| LEAD[Lead form]
  LEAD -->|if configured| SB[(Supabase leads)]
  LEAD -->|otherwise| LS[(localStorage, labelled)]
```

## Stack rationale
React + TypeScript (my strongest stack; type safety for money math), Vite
(fast builds, small bundle), Tailwind-free hand CSS (fewer deps, full control
of contrast for Accessibility ≥90), Vercel serverless for the one secret-
holding endpoint. No website builders, no dashboard templates.

## Data flow
Intake text (≤2000 chars) → `/api/parse` → LLM JSON → schema validation on
server AND client (`validateParsed`) → editable form with inferred flags →
`optimise()` → results. Form state persists in localStorage; share links
encode only workload numbers.

## LLM cost/latency bounds
One call per parse, small model (Gemini 2.0 Flash / GPT-6 Luna, per api/parse.ts), ≤800 output
tokens, temperature 0. Per-IP rate limit 10/min, daily cap
`LLM_DAILY_CAP=200` requests — worst case well under $5/day. Cap hit or any
failure → 429/502 → client heuristic fallback with a clear message. Typical
latency 1–3s; the form is usable meanwhile.

## Abuse protection
Input cap 2000 chars, per-IP rate limit, daily spend cap, schema validation
of all LLM output, no secrets in repo or client bundle, lead email validated,
share URLs carry no PII.

## Scaling to 10,000 reports/day
The app is static + one stateless function, so CDN + serverless scale
horizontally with no changes. Bottlenecks in order: (1) LLM quota/cost —
raise cap, cache parses by text hash, or push more traffic to the heuristic;
(2) lead storage — Supabase/Postgres with an index on created_at handles
10k inserts/day trivially; (3) OG image generation — cache by savings bucket
(already Cache-Control 1h). Rate limiting would move from in-memory to
Upstash/Redis for correctness across instances.
