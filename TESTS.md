# Tests
Run: `npm test` (Vitest). Cost-engine tests in `src/costEngine.test.ts`:
1. Current cost from list prices (hand-computed).
2. Optimised cheaper than current.
3. No double-counting: lever savings sum to total saving.
4. Frontier quality keeps flagship, routing = 0.
5. Zero workload costs zero.
6. Annual = 12 × monthly savings.
7. Caching saving grows with repeated-prefix share.
TODO: 2+ LLM-output validation tests when intake lands (Day 3).
