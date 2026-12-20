# Prompts
Plain-English intake (Day 3, not yet implemented). Planned design:
- System prompt: extract workload lines as JSON only, schema-validated
  (provider/model, requests/month, avg input/output tokens, task type,
  quality, repeated-prefix share, batchable share); mark inferred fields.
- On LLM failure/timeout/invalid JSON: fall back to manual form with a
  clear message. Extracted fields shown for review/edit before calculation.
- Full final prompt, schema, rationale and failed attempts to be pasted
  here when implemented.
