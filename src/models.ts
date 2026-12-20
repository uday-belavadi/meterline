export type Provider = "OpenAI"|"Anthropic"|"Google"|"Mistral"|"DeepSeek"|"Groq (open-weight)";
export type Tier = "flagship"|"mid"|"small";
export interface ModelInfo { id:string; provider:Provider; name:string; tier:Tier;
  inputPerMTok:number; outputPerMTok:number; cachedInputPerMTok:number; batchDiscount:number; }
// Prices USD per 1M tokens, approximate published list prices checked 2026-12-20.
// VERIFY against PRICING_SOURCES.md official pages before submission.
export const MODELS: ModelInfo[] = [
 {id:"gpt-5",provider:"OpenAI",name:"GPT-5",tier:"flagship",inputPerMTok:1.25,outputPerMTok:10,cachedInputPerMTok:0.125,batchDiscount:0.5},
 {id:"gpt-5-mini",provider:"OpenAI",name:"GPT-5 mini",tier:"mid",inputPerMTok:0.25,outputPerMTok:2,cachedInputPerMTok:0.025,batchDiscount:0.5},
 {id:"gpt-5-nano",provider:"OpenAI",name:"GPT-5 nano",tier:"small",inputPerMTok:0.05,outputPerMTok:0.4,cachedInputPerMTok:0.005,batchDiscount:0.5},
 {id:"claude-opus",provider:"Anthropic",name:"Claude Opus",tier:"flagship",inputPerMTok:15,outputPerMTok:75,cachedInputPerMTok:1.5,batchDiscount:0.5},
 {id:"claude-sonnet",provider:"Anthropic",name:"Claude Sonnet",tier:"mid",inputPerMTok:3,outputPerMTok:15,cachedInputPerMTok:0.3,batchDiscount:0.5},
 {id:"claude-haiku",provider:"Anthropic",name:"Claude Haiku",tier:"small",inputPerMTok:0.8,outputPerMTok:4,cachedInputPerMTok:0.08,batchDiscount:0.5},
 {id:"gemini-pro",provider:"Google",name:"Gemini Pro",tier:"flagship",inputPerMTok:1.25,outputPerMTok:10,cachedInputPerMTok:0.31,batchDiscount:0.5},
 {id:"gemini-flash",provider:"Google",name:"Gemini Flash",tier:"mid",inputPerMTok:0.3,outputPerMTok:2.5,cachedInputPerMTok:0.075,batchDiscount:0.5},
 {id:"gemini-flash-lite",provider:"Google",name:"Gemini Flash-Lite",tier:"small",inputPerMTok:0.1,outputPerMTok:0.4,cachedInputPerMTok:0.025,batchDiscount:0.5},
 {id:"mistral-large",provider:"Mistral",name:"Mistral Large",tier:"flagship",inputPerMTok:2,outputPerMTok:6,cachedInputPerMTok:2,batchDiscount:0.5},
 {id:"mistral-medium",provider:"Mistral",name:"Mistral Medium",tier:"mid",inputPerMTok:0.4,outputPerMTok:2,cachedInputPerMTok:0.4,batchDiscount:0.5},
 {id:"mistral-small",provider:"Mistral",name:"Mistral Small",tier:"small",inputPerMTok:0.1,outputPerMTok:0.3,cachedInputPerMTok:0.1,batchDiscount:0.5},
 {id:"deepseek-reasoner",provider:"DeepSeek",name:"DeepSeek Reasoner",tier:"flagship",inputPerMTok:0.55,outputPerMTok:2.19,cachedInputPerMTok:0.14,batchDiscount:0},
 {id:"deepseek-chat",provider:"DeepSeek",name:"DeepSeek Chat",tier:"mid",inputPerMTok:0.27,outputPerMTok:1.1,cachedInputPerMTok:0.07,batchDiscount:0},
 {id:"deepseek-chat-lite",provider:"DeepSeek",name:"DeepSeek Chat (small tier proxy)",tier:"small",inputPerMTok:0.27,outputPerMTok:1.1,cachedInputPerMTok:0.07,batchDiscount:0},
 {id:"llama-405b-groq",provider:"Groq (open-weight)",name:"Llama 3.1 405B (Groq)",tier:"flagship",inputPerMTok:0.79,outputPerMTok:0.79,cachedInputPerMTok:0.79,batchDiscount:0},
 {id:"llama-70b-groq",provider:"Groq (open-weight)",name:"Llama 3.3 70B (Groq)",tier:"mid",inputPerMTok:0.59,outputPerMTok:0.79,cachedInputPerMTok:0.59,batchDiscount:0},
 {id:"llama-8b-groq",provider:"Groq (open-weight)",name:"Llama 3.1 8B (Groq)",tier:"small",inputPerMTok:0.05,outputPerMTok:0.08,cachedInputPerMTok:0.05,batchDiscount:0},
];
export const modelById=(id:string)=>MODELS.find(m=>m.id===id) ?? MODELS[0];
