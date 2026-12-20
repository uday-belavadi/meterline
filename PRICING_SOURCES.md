# Pricing sources
Prices in `src/models.ts` are USD per 1M tokens (input / output / cached
input), approximate published list prices noted 2026-12-20.
**TODO before submission: re-check every number on the official page below
and update the date — accuracy is spot-checked in review.**

| Provider | Models used | Official pricing page |
|---|---|---|
| OpenAI | GPT-5, GPT-5 mini, GPT-5 nano | https://openai.com/api/pricing/ |
| Anthropic | Claude Opus, Sonnet, Haiku | https://www.anthropic.com/pricing |
| Google | Gemini Pro, Flash, Flash-Lite | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | Large, Medium, Small | https://mistral.ai/pricing |
| DeepSeek | Reasoner, Chat | https://api-docs.deepseek.com/quick_start/pricing |
| Groq (open-weight Llama) | Llama 3.1 405B, 3.3 70B, 3.1 8B | https://groq.com/pricing |

Notes / assumptions:
- Cached-input price = provider prompt-cache read price where published;
  where a provider publishes none (Mistral, Groq at time of writing), cached
  = list price, so caching saving is honestly zero for them.
- Batch discount 50% where the provider offers a batch API at half price
  (OpenAI, Anthropic, Google, Mistral); 0% for DeepSeek/Groq.
- DeepSeek "small tier" reuses DeepSeek Chat pricing as a proxy — DeepSeek
  does not publish a smaller chat model; flagged in the model name.
- Committed capacity is a flat 20% off remaining cost, per the brief's
  stated assumption — not a provider quote.
