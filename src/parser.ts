import { MODELS } from "./models";
import type { Quality, TaskType, WorkloadLine } from "./costEngine";

export interface ParsedLine extends WorkloadLine { inferred: string[] }
export interface ParseResult { lines: ParsedLine[]; warnings: string[]; source: "heuristic" | "llm" }

export const MAX_INTAKE_CHARS = 2000;
const TASKS: TaskType[] = ["chat","classification","summarisation","code","rag","agentic"];
const QUALITIES: Quality[] = ["frontier","good-enough","cheapest"];

const MODEL_ALIASES: [RegExp,string][] = [
  [/opus/i,"claude-opus"],[/sonnet/i,"claude-sonnet"],[/haiku/i,"claude-haiku"],
  [/terra|gpt[-\s]?5\s*mini/i,"gpt-5-mini"],[/luna|gpt[-\s]?5\s*nano/i,"gpt-5-nano"],[/sol|gpt[-\s]?[56]|chatgpt|openai/i,"gpt-5"],
  [/flash[-\s]?lite/i,"gemini-flash-lite"],[/helium|gemini.*flash/i,"gemini-flash"],[/carbon|gemini/i,"gemini-pro"],
  [/mistral\s*large/i,"mistral-large"],[/mistral\s*(5\s*)?flash|mistral\s*medium/i,"mistral-medium"],[/mistral/i,"mistral-small"],
  [/deepseek.*(reason|v4|pro)/i,"deepseek-reasoner"],[/deepseek/i,"deepseek-chat"],
  [/gpt[-\s]?oss\s*120|llama.*405/i,"llama-405b-groq"],[/qwen|llama.*70/i,"llama-70b-groq"],[/gpt[-\s]?oss|llama|groq/i,"llama-8b-groq"],
  [/claude|anthropic/i,"claude-sonnet"],
];

function num(s: string): number {
  const m = s.replace(/,/g,"").match(/(\d+(?:\.\d+)?)\s*(k|thousand|m|million|lakh|crore)?/i);
  if (!m) return NaN;
  let n = parseFloat(m[1]); const u=(m[2]||"").toLowerCase();
  if (u==="k"||u==="thousand") n*=1e3;
  if (u==="m"||u==="million") n*=1e6;
  if (u==="lakh") n*=1e5;
  if (u==="crore") n*=1e7;
  return n;
}
function findNum(text:string, patterns:RegExp[]):number|undefined{
  for(const p of patterns){ const m=text.match(p); if(m){ const n=num(m[1]); if(Number.isFinite(n)) return n; } }
  return undefined;
}
function pctNear(text:string, keywords:RegExp):number|undefined{
  // For each "N%" in the text, measure distance to the nearest keyword hit;
  // the closest percentage wins (so "60% same prompt, 30% can wait" splits right).
  const kw=new RegExp(keywords.source,"gi"); const hits:number[]=[]; let m:RegExpExecArray|null;
  while((m=kw.exec(text)))hits.push(m.index);
  if(!hits.length)return undefined;
  let best:number|undefined,bestDist=Infinity;
  const pct=/(\d+(?:\.\d+)?)\s*%/g;
  while((m=pct.exec(text))){
    const d=Math.min(...hits.map(h=>Math.abs(h-m!.index)));
    if(d<bestDist){bestDist=d;best=parseFloat(m[1]);}
  }
  return best!==undefined&&bestDist<=60?Math.min(100,Math.max(0,best))/100:undefined;
}
/** Deterministic client-side fallback. Never calls an LLM; every value it
 *  guesses is listed in `inferred` so the UI can flag it for review. */
export function parseHeuristic(input: string): ParseResult {
  const warnings:string[]=[];
  const text=input.slice(0,MAX_INTAKE_CHARS).trim();
  if(!text) return {lines:[],warnings:["Describe your workload first, e.g. '50k chat requests a month on GPT-6.2 Sol, 1500 input and 400 output tokens'."],source:"heuristic"};
  // Split into workload chunks on newlines/semicolons, else one line.
  const chunks=text.split(/\n|;/).map(s=>s.trim()).filter(Boolean);
  const lines:ParsedLine[]=chunks.map((chunk,i)=>{
    const inferred:string[]=[];
    const alias=MODEL_ALIASES.find(([re])=>re.test(chunk));
    const modelId=alias?alias[1]:"gpt-5"; if(!alias)inferred.push("model");
    let requests=findNum(chunk,[/([\d,.]+\s*(?:k|m|million|thousand|lakh)?)\s+(?:\w+\s+){0,3}?(?:requests?|calls?|queries|messages|chats?)\b/i,
      /(?:requests?|calls?|queries)\D{0,20}?([\d,.]+\s*(?:k|m|million|thousand|lakh)?)/i]);
    if(requests===undefined){requests=50000;inferred.push("requestsPerMonth");}
    // "2000 input tokens", "2000 input and 500 output tokens", "input: 2000"
    let inTok=findNum(chunk,[/([\d,.]+\s*(?:k)?)\s*(?:input|prompt)\s*tokens?/i,
      /([\d,.]+\s*(?:k)?)\s*(?:input|prompt)\b/i,/input\D{0,15}?([\d,.]+\s*k?)\s*tokens?/i]);
    if(inTok===undefined){inTok=1500;inferred.push("avgInputTokens");}
    let outTok=findNum(chunk,[/([\d,.]+\s*(?:k)?)\s*(?:output|completion|response)\s*tokens?/i,
      /([\d,.]+\s*(?:k)?)\s*(?:output|completion|response)\b/i,/output\D{0,15}?([\d,.]+\s*k?)\s*tokens?/i]);
    if(outTok===undefined){outTok=400;inferred.push("avgOutputTokens");}
    let taskType:TaskType="chat";
    if(/classif|extract|label|tagging|sentiment/i.test(chunk))taskType="classification";
    else if(/summar/i.test(chunk))taskType="summarisation";
    else if(/code|coding|programming|debug/i.test(chunk))taskType="code";
    else if(/\brag\b|retrieval|q&a|question answer|knowledge base|docs? search/i.test(chunk))taskType="rag";
    else if(/agent|multi[-\s]?step|tool[-\s]?use|workflow/i.test(chunk))taskType="agentic";
    else if(!/chat|support|conversation/i.test(chunk))inferred.push("taskType");
    let quality:Quality="good-enough";
    if(/frontier|best quality|must be (?:the )?best|highest quality|no quality drop/i.test(chunk))quality="frontier";
    else if(/cheapest|lowest cost|as cheap as possible/i.test(chunk))quality="cheapest";
    else inferred.push("quality");
    let repeated=pctNear(chunk,/(?:repeated|same|cache|caching|prefix|system prompt)/);
    if(repeated===undefined){repeated=0.4;inferred.push("repeatedPrefixShare");}
    let batchable=pctNear(chunk,/(?:batch|wait|overnight|24\s*h|delay|async)/);
    if(batchable===undefined){batchable=/batch|overnight|can wait/i.test(chunk)?0.5:0.2;inferred.push("batchableShare");}
    return {id:`parsed-${i}-${Date.now()}`,modelId,requestsPerMonth:Math.round(requests),
      avgInputTokens:Math.round(inTok),avgOutputTokens:Math.round(outTok),taskType,quality,
      repeatedPrefixShare:repeated,batchableShare:batchable,inferred};
  });
  if(lines.some(l=>l.inferred.length))warnings.push("Fields marked 'inferred' were guessed — check them before trusting the numbers.");
  return {lines,warnings,source:"heuristic"};
}

/** Schema validation for LLM (or any untrusted) parse output. Returns null
 *  on any structural problem so callers fall back to the manual form. */
export function validateParsed(data: unknown): ParsedLine[] | null {
  if(!data||typeof data!=="object")return null;
  const raw=(data as {lines?:unknown}).lines;
  if(!Array.isArray(raw)||raw.length===0||raw.length>10)return null;
  const ids=new Set(MODELS.map(m=>m.id)); const out:ParsedLine[]=[];
  for(const [i,r] of raw.entries()){
    if(!r||typeof r!=="object")return null;
    const o=r as Record<string,unknown>;
    const n=(k:string,min:number,max:number)=>typeof o[k]==="number"&&Number.isFinite(o[k] as number)&&(o[k] as number)>=min&&(o[k] as number)<=max?(o[k] as number):null;
    const requests=n("requestsPerMonth",0,1e9), inTok=n("avgInputTokens",0,1e6), outTok=n("avgOutputTokens",0,1e6);
    const rep=n("repeatedPrefixShare",0,1), bat=n("batchableShare",0,1);
    if(typeof o.modelId!=="string"||!ids.has(o.modelId))return null;
    if(!TASKS.includes(o.taskType as TaskType))return null;
    if(!QUALITIES.includes(o.quality as Quality))return null;
    if(requests===null||inTok===null||outTok===null||rep===null||bat===null)return null;
    const inferred=Array.isArray(o.inferred)?o.inferred.filter(x=>typeof x==="string").slice(0,8) as string[]:[];
    out.push({id:`llm-${i}-${Date.now()}`,modelId:o.modelId,requestsPerMonth:requests,
      avgInputTokens:inTok,avgOutputTokens:outTok,taskType:o.taskType as TaskType,
      quality:o.quality as Quality,repeatedPrefixShare:rep,batchableShare:bat,inferred});
  }
  return out;
}
