# Retro
<!-- Drafted 2026-12-20; updated 2026-12-23 and finalised 2026-12-24. -->

## Hardest bug
The recommendation ranking bug: sorting candidate models by list price made
models with no prompt-cache pricing look cheapest, then the caching lever
saved nothing and total optimised cost was worse than a slightly pricier
model with cheap cached input. The fix was ranking by *effective* cost —
input blended at the repeated-prefix share plus batch discount — and the
same effective-cost function is now shared by downgrade, routing and top-3.
A second, smaller bug: the heuristic parser assigned "60%" to both caching
and batch in "60% same prompt, 30% can wait"; nearest-keyword percentage
matching fixed it, with a regression test. Lesson: in money code, the order
of operations and what a price *includes* matter more than the price itself,
and every parser guess needs a test with a realistic sentence, not a tidy one.

## A decision I reversed
Originally the plan was a database-backed report (Supabase) with short IDs.
I reversed to URL-encoded state: share links work with zero backend, cannot
leak email/company because they never enter the URL, and there is nothing to
secure or pay for during the assignment week. The cost is long URLs and no
share analytics. Supabase remains wired only for optional lead storage.
Reversing early kept Day 1 shippable; a database would have eaten the first
two days in auth/RLS debugging for a feature users do not see.

## Prompt evolution
The intake prompt started as "extract the workload as JSON". It broke on
vague input: the model happily invented volumes. Evolution: (1) exact enum
lists for model/task/quality, (2) explicit defaults, (3) an `inferred[]`
field forcing the model to name its guesses, (4) JSON mode + temperature 0,
(5) schema validation with heuristic fallback. Breaking input to keep
testing: "we spend a lot on AI for support" — correct behaviour is defaults
flagged inferred plus the editable form, never a confident fake breakdown.
Still no real LLM failure transcript: whether a provider key is configured
on the deployment was not confirmed, so the heuristic path is the one
exercised live. Not inventing a transcript.

## AI coding tools
Used Muse (AI assistant) heavily for scaffolding, the cost engine, parser,
tests and docs, with me directing scope and reviewing output. Where it was
wrong: early ranking by list price (above) and percentage attribution in the
parser — both caught by tests I insisted on, not by reading code. It also
cannot do the parts that matter most for this assignment: customer
conversations, deploying under my accounts, and judging whether prices are
actually current. Disclosing this honestly: the code is AI-assisted, the
decisions, verification and submission are mine.

## Self-ratings (1–10)
- Discipline: 6 — started late (Day 3 of 6) but then shipped a full slice.
- Code quality: 7 — typed, tested engine; UI is one big component.
- Design: 6 — clean and accessible, not yet delightful.
- Problem-solving: 7 — effective-cost ranking and fallback design.
- Product thinking: 6 — honest states and lead capture are in; customer
  evidence is still missing, which caps this score.

## Final note — 2026-12-24
Submitted (or ready to submit) with the customer-evidence gap stated
plainly: no real conversations were completed in time, so
CUSTOMER_CONVERSATIONS.md remains an honest template and screenshots /
demo video are still TODO in the README. The engineering claims in this
repo (prices checked 2026-12-21, 16/16 tests, build passing, commits on
20–24 Dec) are verifiable in the repo and live deployment; the missing
items are missing, not dressed up.
