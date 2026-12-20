# Model Tiers
Tiers: flagship / mid / small per provider (see `src/models.ts`).
Quality mapping used by the engine (`minTier` in `src/costEngine.ts`):
- Must stay frontier → flagship only, any task.
- Good enough: code/agentic/RAG → mid minimum; chat/classification/
  summarisation → small acceptable.
- Cheapest that works → small.
Basis: provider model cards and public leaderboards (LMArena
https://lmarena.ai, provider docs). TODO before submission: cite 2-3
specific benchmark sources per task type and sanity-check tier placements.
