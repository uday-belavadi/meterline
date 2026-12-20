# Model tiers
Each provider contributes flagship / mid / small. Tier = capability band, not
price. The engine recommends the cheapest model whose tier meets the line's
minimum: frontier quality → flagship; good-enough → mid for code/RAG/agentic,
small for chat/classification/summarisation; cheapest → small.

| Tier | Models | Rationale |
|---|---|---|
| Flagship | GPT-5, Claude Opus, Gemini Pro, Mistral Large, DeepSeek Reasoner, Llama 405B | Providers' top reasoning/quality models; needed when quality must not drop. |
| Mid | GPT-5 mini, Claude Sonnet, Gemini Flash, Mistral Medium, DeepSeek Chat, Llama 70B | Default production tier for most apps; strong instruction following. |
| Small | GPT-5 nano, Claude Haiku, Gemini Flash-Lite, Mistral Small, Llama 8B | Classification, extraction, summarisation, simple chat at a fraction of cost. |

Sources to cite when verifying (TODO: pin exact leaderboard snapshots):
provider model docs above; LMArena leaderboard https://lmarena.ai ;
Artificial Analysis https://artificialanalysis.ai . Tier calls are judgement
based on provider positioning + public benchmarks — a small model that tops a
narrow task benchmark can still fail open-ended chat, which is why task type
gates the minimum tier.
