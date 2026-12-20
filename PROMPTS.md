# Prompts
The only LLM use is plain-English intake parsing (`api/parse.ts`). Cost and
recommendations are deterministic code.

## Production prompt (verbatim from api/parse.ts)
"Convert the user's LLM workload description into JSON only, no markdown.
Schema: {lines:[{modelId, requestsPerMonth, avgInputTokens, avgOutputTokens,
taskType, quality, repeatedPrefixShare, batchableShare, inferred[]}]}.
Rules: one line per distinct workload. If a field is not stated, use a
sensible default (50000 requests, 1500 input, 400 output, chat, good-enough,
0.4 repeated prefix, 0.2 batchable) and list it in inferred. Never invent a
model the user did not imply; default modelId gpt-5 + inferred. JSON only."
(modelId/taskType/quality are constrained to exact enums in the real prompt.)

## Design rationale
- JSON-only + temperature 0 + provider JSON mode: parse failures become
  detectable, not silent.
- `inferred[]` forces the model to confess guesses; UI marks them.
- Defaults mirror the heuristic parser so both paths behave alike.
- Output is schema-validated twice (server + client); invalid → fallback.

## Failed attempts / breaking inputs
- Percentages: "60% same prompt, 30% can wait" — early heuristic assigned
  the first % to both levers. Fixed by nearest-keyword matching + a test.
- Vague input ("we spend a lot on AI") must not fabricate a workload: both
  parsers fall back to defaults with everything marked inferred, and the
  form is shown for correction.
- TODO: log real LLM failures once an API key is configured and tested.
