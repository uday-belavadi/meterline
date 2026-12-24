# Tests — `npm test` (Vitest), 16 tests, all passing 2026-12-24 (also 2026-12-22 and 2026-12-23); production build also passing 2026-12-24

## Cost engine (`src/costEngine.test.ts`, 7)
1. Current cost computed from list prices (hand-checked arithmetic).
2. Optimised cost is cheaper than current.
3. **No double-counting:** lever savings sum exactly to total saving.
4. Frontier quality keeps flagship tier and disables routing.
5. Zero workload costs zero (no NaN/divide-by-zero).
6. Annual savings = 12 × monthly.
7. Caching saving grows with repeated-prefix share.

## Parser + validation (`src/parser.test.ts`, 9)
8. Heuristic extracts model, volume (200k), tokens, cache/batch shares.
9. Multi-line split, task/quality detection, inferred flags present.
10. Empty input → no lines + warning (no crash).
11. Schema-valid LLM output accepted.
12. **LLM validation rejects** unknown model, bad enum, share >1, non-object,
    empty lines — caller falls back instead of trusting garbage.
13. Share URL round-trip; encoded code contains no email; garbage → null.
14. Email validation; mailto report contains savings + link.
15. The app's own example sentence parses exactly ("2000 input and 500 output
    tokens" — regression from live QA 2026-12-22).
16. **Crafted share codes** are clamped/rejected: negative requests/tokens
    and >100% shares cannot produce negative spend; unknown model or bad
    task/quality enum → null; inferred markers survive, junk dropped.

CI (`.github/workflows/ci.yml`) runs typecheck, tests and build on push to main.
