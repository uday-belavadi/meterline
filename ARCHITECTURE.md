# Architecture
```mermaid
flowchart LR
  Visitor --> UI[React SPA]
  UI --> Engine[Deterministic cost engine]
  UI --> Intake[Plain-English intake - serverless, Day 3]
  Intake --> LLM[LLM structured output]
  UI --> API[Serverless API - Day 3]
  API --> DB[(Supabase Postgres)]
  API --> Mail[Resend transactional email]
  API --> OG[Dynamic OG image]
```
Data flow: workload lines (persisted in localStorage) → cost engine →
results. Day 3: save report → DB → email link + shareable public URL
(email/company stripped publicly).
Stack: React, Vite, TypeScript — matches my existing skills (React/TS),
fast builds, easy static deploy. LLM calls server-side only, daily spend
cap $5, rate limit per IP, max input length (documented Day 3).
Scaling to 10,000 reports/day: static CDN front end, stateless serverless
API, Postgres with indexed report slug, cached OG images, LLM intake
rate-limited and capped; cost engine is pure CPU and trivially cacheable.
