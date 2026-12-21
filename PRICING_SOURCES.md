# Pricing sources

Prices in `src/models.ts` are USD per 1M tokens (input / output / cached
input), standard list prices **verified 2026-12-21** on the official pages
below. Day-1 (2026-12-20) figures were materially stale: the GPT-5 family
and Groq's Llama models had been retired, Claude Opus had dropped from
$15/$75 to $4/$20 (Opus 5.5), and DeepSeek had replaced Chat/Reasoner with
Flash/V4 Pro. Each tier was re-pointed at the provider's current model;
internal model ids were kept stable so shared report links still resolve.

| Provider | Models used (flagship / mid / small) | Official pricing page |
|---|---|---|
| OpenAI | GPT-6.2 Sol $2/$10, cached $0.10 · GPT-6.1 Terra $1/$5, cached $0.05 · GPT-6 Luna $0.10/$0.50, cached $0.01 | https://developers.openai.com/api/docs/pricing |
| Anthropic | Claude Opus 5.5 $4/$20, cache read $0.20 · Sonnet 5.5 $2/$10, cache read $0.10 · Haiku 5.5 $0.10/$0.50, cache read $0.01 | https://platform.claude.com/docs/en/about-claude/pricing |
| Google | Gemini Carbon $4/$20, cached $0.20 · Gemini Helium $1.50/$7.50, cached $0.075 · Gemini 3.5 Flash-Lite $0.30/$2.50, cached $0.03 | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | Mistral Large 4 $0.70/$2.10, cached $0.07 · Mistral 5 Flash $0.21/$0.60, cached $0.025 · Mistral 5 Nano $0.105/$0.30, cached $0.0125 | https://docs.mistral.ai/inference/pricing |
| DeepSeek | DeepSeek V4 Pro $0.66/$1.98, cache hit $0.022 · DeepSeek Flash $0.15/$0.60, cache hit $0.003 (also small-tier proxy) | https://api-docs.deepseek.com/quick_start/pricing |
| Groq (open-weight) | GPT-OSS 120B $0.33/$0.71, cached $0.17 · Qwen 3.8 27B (preview) $0.80/$4.00, no cached rate · GPT-OSS 20B $0.17/$0.36, cached $0.09 | https://console.groq.com/docs/models |

Notes / assumptions (all checked 2026-12-21):
- Cached-input price = provider prompt-cache read price where published;
  where none is published (Qwen 3.8 27B on Groq), cached = list price, so
  the caching saving is honestly zero for it. Cache-write charges are not
  modelled.
- Batch/async discount: 50% where the provider's batch API is half price
  (Anthropic, Google, Mistral, Groq GPT-OSS models); OpenAI 40% (its
  8-hour background window is 40% below Standard; 2-hour is 30%); 0% for
  DeepSeek and for Qwen on Groq (not on Groq's Batch API model list).
- Claude Haiku 5.5 prices above are for prompts up to 100,000 tokens;
  longer prompts are 5x ($0.50/$2.50, cache read $0.05). Not modelled.
- DeepSeek prices above are off-peak rates; peak hours (01:00-04:00 and
  06:00-10:00 UTC, Mon-Fri) are exactly 2x. DeepSeek publishes only two
  models, so the small tier reuses Flash pricing as a proxy, flagged in
  the model name.
- Groq retired Llama 3.1 8B / 3.3 70B for self-serve on 2026-08-16
  (enterprise "Contact Sales" only), so Groq tiers now use its current
  open-weight catalogue. Qwen 3.8 27B is a preview model on Groq.
- Committed capacity is a flat 20% off remaining cost, per the brief's
  stated assumption — not a provider quote.
