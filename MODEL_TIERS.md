# Model tiers
Each provider contributes flagship / mid / small. Tier = capability band, not
price. The engine recommends the cheapest model whose tier meets the line's
minimum: frontier quality → flagship; good-enough → mid for code/RAG/agentic,
small for chat/classification/summarisation; cheapest → small.

| Tier | Models | Rationale |
|---|---|---|
| Flagship | GPT-6.2 Sol, Claude Opus 5.5, Gemini Carbon, Mistral Large 4, DeepSeek V4 Pro, GPT-OSS 120B (Groq) | Providers' top reasoning/quality models; needed when quality must not drop. |
| Mid | GPT-6.1 Terra, Claude Sonnet 5.5, Gemini Helium, Mistral 5 Flash, DeepSeek Flash, Qwen 3.8 27B (Groq, preview) | Default production tier for most apps; strong instruction following. |
| Small | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral 5 Nano, DeepSeek Flash (proxy), GPT-OSS 20B (Groq) | Classification, extraction, summarisation, simple chat at a fraction of cost. |

Sources to cite when verifying (TODO: pin exact leaderboard snapshots):
provider model docs above; LMArena leaderboard https://lmarena.ai ;
Artificial Analysis https://artificialanalysis.ai . Tier calls are judgement
based on provider positioning + public benchmarks — a small model that tops a
narrow task benchmark can still fail open-ended chat, which is why task type
gates the minimum tier.
