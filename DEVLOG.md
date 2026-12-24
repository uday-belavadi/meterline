# Devlog
- 2026-12-18: Assignment received. No work (honest zero day).
- 2026-12-19: No build work; planned the 5-day schedule (20–24 Dec) around
  the 5-distinct-commit-days rule.
- 2026-12-20: Scaffold, cost engine + tests, intake parser (LLM endpoint +
  heuristic fallback), results/chart/share/lead capture, docs. Day 1 pushed
  to github.com/uday-belavadi/meterline.
- 2026-12-21: Deployed live at meterline-omega.vercel.app. Verified all 18
  model prices on official provider pages; most Day-1 models were retired or
  repriced, so tiers now price current models (GPT-6.2 Sol/Terra/Luna, Claude
  Opus/Sonnet/Haiku 5.5, Gemini Carbon/Helium/3.5 Flash-Lite, Mistral Large
  4/5 Flash/5 Nano, DeepSeek V4 Pro/Flash, Groq GPT-OSS 120B/Qwen 3.8 27B/
  GPT-OSS 20B). PRICING_SOURCES.md rewritten with checked date and caveats
  (Haiku long-prompt tier, DeepSeek peak = 2x off-peak, OpenAI background
  discount 40% not 50%). Tests 14/14, build passes.
- 2026-12-22: Live quality pass. Intake/share/email states tested on the
  deployed app; fixed parser missing "2000 input and 500 output tokens"
  (used the 1,500 default), share-link validation (crafted negative-request
  link showed negative spend; unknown-model links now show a clear
  unreadable-link message instead of a previous workload), inferred markers
  surviving share links, form clamping on blur, email error/copy, narrow-
  screen table scrolling (mobile viewport itself not emulatable in the test
  browser). Tests 16/16, build passes.
- 2026-12-23: Final-polish doc audit. Fixed stale intake-model name in
  ARCHITECTURE.md (retired GPT-5 nano -> Gemini 2.0 Flash / GPT-6 Luna as
  in api/parse.ts), footer now shows the 2026-12-21 price-verification date
  and links PRICING_SOURCES.md, TESTS.md re-dated. Live site re-checked;
  tests 16/16, build passes. Still open, honestly: 3 customer conversations,
  screenshots + demo video.
- 2026-12-24: Submission day. Final verification: commits on 20–24 Dec
  (5 distinct days), tests 16/16 and build passing re-run today, repo
  public, required docs all present at root. Still honestly missing:
  3 real customer conversations (CUSTOMER_CONVERSATIONS.md is a template),
  README screenshots and demo video. Not invented to fill the gap.
  (Entries added daily — not backfilled.)
