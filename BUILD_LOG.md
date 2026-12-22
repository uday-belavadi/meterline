# Build log

## Day 1 — 2026-12-18
- Hours worked: 0
- Shipped today: Nothing. Assignment received; not started.
- Learned: —
- Stuck on: —
- Tomorrow: Read the brief properly.

## Day 2 — 2026-12-19
- Hours worked: 0
- Shipped today: Nothing on the build. (Sapphire IQ orientation + other applications.)
- Learned: The commit-day rule means starting 20 Dec leaves exactly 5 commit days.
- Stuck on: —
- Tomorrow: Scaffold + cost engine, commit.

## Day 3 — 2026-12-20
- Hours worked: TODO — fill in real hours
- Shipped today: Vite React TS scaffold; 18 models across 6 providers;
  deterministic cost engine (downgrade/caching/batch/routing/committed, no
  double-counting) with tests; multi-line workload form persisted in
  localStorage; results with top-3 comparison; plain-English intake (serverless
  LLM endpoint with schema validation, rate limit, daily cap + heuristic
  fallback); lever chart; shareable URL-encoded reports + saved reports;
  email capture (Supabase-ready, honest local fallback); OG/Twitter meta +
  dynamic OG endpoint; docs. Pushed Day 1 to GitHub the same night.
- Learned: Ranking recommendations by list price alone lets no-cache-pricing
  models win unfairly — rank by effective cost including caching/batch.
- Stuck on: GitHub push from laptop; solved via web upload.
- Tomorrow: Deploy to Vercel, add API key, verify prices, customer conversations.

## Day 4 — 2026-12-21
- Hours worked: TODO — fill in real hours
- Shipped today: Verified every model price against the official provider
  pricing pages and corrected the table. Day-1 prices were materially stale:
  GPT-5 family and Groq's Llama models retired, Claude Opus $15/$75 -> Opus
  5.5 $4/$20, DeepSeek Chat/Reasoner replaced by Flash/V4 Pro. All 18 tiers
  re-pointed at current models with checked input/output/cached/batch rates
  (PRICING_SOURCES.md, checked 2026-12-21); parser aliases updated for the
  new model names (old names still map to the same tiers); intake endpoint
  moved off the retired gpt-5-nano; README live URL + renamed GitHub repo
  link fixed. Tests 14/14, build passes.
- Learned: Model line-ups churn faster than a static table — pin exact model
  versions and a checked date, or the savings numbers quietly rot.
- Stuck on: 3 real customer conversations still to do (only I can do these).
- Tomorrow: Screenshots + demo video, customer conversations, Lighthouse.

## Day 5 — 2026-12-22
- Hours worked: TODO — fill in real hours
- Shipped today: Quality pass on the live app (intake, share link, email
  capture states; mobile viewport could not be emulated in the test browser,
  so narrow-layout fixes are code-level only). Bugs found live and fixed:
  (1) heuristic parser ignored "2000 input" in its own example sentence
  ("2000 input and 500 output tokens") and silently used the 1,500 default,
  skewing the headline; (2) a crafted share link with negative requests
  showed negative spend/savings — share codes now get the same validation as
  LLM output (known model/enums or the link is rejected with a visible
  message instead of silently showing a previous workload, numbers clamped);
  (3) "inferred — check" markers now survive share links; (4) form values
  clamp on blur (150% no longer sits in the field), stale email error clears
  on typing, email copy fixed, results table scrolls on narrow screens.
  Tests 14 -> 16, build passes.
- Learned: A share link is untrusted input, not just state — validate it like
  any other external data. And test the example sentence you ship.
- Stuck on: 3 real customer conversations still to do (only I can do these);
  screenshots + demo video still TODO.
- Tomorrow: Screenshots + demo video, customer conversations, final checks.

## Day 6 — 2026-12-23
- Hours worked: TODO
- Shipped today: TODO
- Learned: TODO
- Stuck on: TODO
- Tomorrow: Final polish + submit before 24 Dec 11:59pm IST.

<!-- Deadline: 2026-12-24 11:59pm IST. Add a final entry on submission day. -->
