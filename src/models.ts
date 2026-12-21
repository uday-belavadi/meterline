export type Provider = "OpenAI"|"Anthropic"|"Google"|"Mistral"|"DeepSeek"|"Groq (open-weight)";
export type Tier = "flagship"|"mid"|"small";
export interface ModelInfo { id:string; provider:Provider; name:string; tier:Tier;
  inputPerMTok:number; outputPerMTok:number; cachedInputPerMTok:number; batchDiscount:number; }
// Prices USD per 1M tokens, standard list prices verified 2026-12-21 against
// the official provider pages in PRICING_SOURCES.md. Model ids are kept stable
// from Day 1 so shared report links keep working; display names are the
// current models those ids now price. Several Day-1 models (GPT-5 family,
// Llama on Groq, DeepSeek Chat/Reasoner, Claude Opus at $15/$75) were retired
// or repriced, so each tier was re-pointed at the provider's current model.
export const MODELS: ModelInfo[] = [
 {id:"gpt-5",provider:"OpenAI",name:"GPT-6.2 Sol",tier:"flagship",inputPerMTok:2,outputPerMTok:10,cachedInputPerMTok:0.1,batchDiscount:0.4},
 {id:"gpt-5-mini",provider:"OpenAI",name:"GPT-6.1 Terra",tier:"mid",inputPerMTok:1,outputPerMTok:5,cachedInputPerMTok:0.05,batchDiscount:0.4},
 {id:"gpt-5-nano",provider:"OpenAI",name:"GPT-6 Luna",tier:"small",inputPerMTok:0.1,outputPerMTok:0.5,cachedInputPerMTok:0.01,batchDiscount:0.4},
 {id:"claude-opus",provider:"Anthropic",name:"Claude Opus 5.5",tier:"flagship",inputPerMTok:4,outputPerMTok:20,cachedInputPerMTok:0.2,batchDiscount:0.5},
 {id:"claude-sonnet",provider:"Anthropic",name:"Claude Sonnet 5.5",tier:"mid",inputPerMTok:2,outputPerMTok:10,cachedInputPerMTok:0.1,batchDiscount:0.5},
 {id:"claude-haiku",provider:"Anthropic",name:"Claude Haiku 5.5",tier:"small",inputPerMTok:0.1,outputPerMTok:0.5,cachedInputPerMTok:0.01,batchDiscount:0.5},
 {id:"gemini-pro",provider:"Google",name:"Gemini Carbon",tier:"flagship",inputPerMTok:4,outputPerMTok:20,cachedInputPerMTok:0.2,batchDiscount:0.5},
 {id:"gemini-flash",provider:"Google",name:"Gemini Helium",tier:"mid",inputPerMTok:1.5,outputPerMTok:7.5,cachedInputPerMTok:0.075,batchDiscount:0.5},
 {id:"gemini-flash-lite",provider:"Google",name:"Gemini 3.5 Flash-Lite",tier:"small",inputPerMTok:0.3,outputPerMTok:2.5,cachedInputPerMTok:0.03,batchDiscount:0.5},
 {id:"mistral-large",provider:"Mistral",name:"Mistral Large 4",tier:"flagship",inputPerMTok:0.7,outputPerMTok:2.1,cachedInputPerMTok:0.07,batchDiscount:0.5},
 {id:"mistral-medium",provider:"Mistral",name:"Mistral 5 Flash",tier:"mid",inputPerMTok:0.21,outputPerMTok:0.6,cachedInputPerMTok:0.025,batchDiscount:0.5},
 {id:"mistral-small",provider:"Mistral",name:"Mistral 5 Nano",tier:"small",inputPerMTok:0.105,outputPerMTok:0.3,cachedInputPerMTok:0.0125,batchDiscount:0.5},
 {id:"deepseek-reasoner",provider:"DeepSeek",name:"DeepSeek V4 Pro",tier:"flagship",inputPerMTok:0.66,outputPerMTok:1.98,cachedInputPerMTok:0.022,batchDiscount:0},
 {id:"deepseek-chat",provider:"DeepSeek",name:"DeepSeek Flash",tier:"mid",inputPerMTok:0.15,outputPerMTok:0.6,cachedInputPerMTok:0.003,batchDiscount:0},
 {id:"deepseek-chat-lite",provider:"DeepSeek",name:"DeepSeek Flash (small tier proxy)",tier:"small",inputPerMTok:0.15,outputPerMTok:0.6,cachedInputPerMTok:0.003,batchDiscount:0},
 {id:"llama-405b-groq",provider:"Groq (open-weight)",name:"GPT-OSS 120B (Groq)",tier:"flagship",inputPerMTok:0.33,outputPerMTok:0.71,cachedInputPerMTok:0.17,batchDiscount:0.5},
 {id:"llama-70b-groq",provider:"Groq (open-weight)",name:"Qwen 3.8 27B (Groq, preview)",tier:"mid",inputPerMTok:0.8,outputPerMTok:4,cachedInputPerMTok:0.8,batchDiscount:0},
 {id:"llama-8b-groq",provider:"Groq (open-weight)",name:"GPT-OSS 20B (Groq)",tier:"small",inputPerMTok:0.17,outputPerMTok:0.36,cachedInputPerMTok:0.09,batchDiscount:0.5},
];
export const modelById=(id:string)=>MODELS.find(m=>m.id===id) ?? MODELS[0];
