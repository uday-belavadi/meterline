import { MODELS, modelById, type ModelInfo, type Tier } from "./models";
export type TaskType="chat"|"classification"|"summarisation"|"code"|"rag"|"agentic";
export type Quality="frontier"|"good-enough"|"cheapest";
export interface WorkloadLine{ id:string; modelId:string; requestsPerMonth:number;
 avgInputTokens:number; avgOutputTokens:number; taskType:TaskType; quality:Quality;
 repeatedPrefixShare:number; batchableShare:number; }
export interface LineResult{ line:WorkloadLine; currentModel:ModelInfo; recommendedModel:ModelInfo;
 currentMonthly:number; optimisedMonthly:number; annualSavings:number;
 levers:{downgrade:number;caching:number;batch:number;routing:number;committed:number};
 reason:string; topThree:ModelInfo[]; }
const tierRank:Record<Tier,number>={small:0,mid:1,flagship:2};
export function minTier(task:TaskType,quality:Quality):Tier{
 if(quality==="frontier") return "flagship";
 if(quality==="cheapest") return "small";
 return (task==="code"||task==="agentic"||task==="rag") ? "mid" : "small";
}
function blended(m:ModelInfo,l:WorkloadLine){
 const inTok=l.requestsPerMonth*l.avgInputTokens, outTok=l.requestsPerMonth*l.avgOutputTokens;
 return (inTok*m.inputPerMTok+outTok*m.outputPerMTok)/1e6;
}
// Effective cost incl. caching + batch, used to rank recommendations so a
// model with no cache pricing does not win purely on list price.
function effective(m:ModelInfo,l:WorkloadLine){
 const inTok=l.requestsPerMonth*l.avgInputTokens, outTok=l.requestsPerMonth*l.avgOutputTokens;
 const rep=Math.min(1,Math.max(0,l.repeatedPrefixShare||0));
 const input=(inTok*(1-rep)*m.inputPerMTok + inTok*rep*m.cachedInputPerMTok)/1e6;
 const total=input + outTok*m.outputPerMTok/1e6;
 return total*(1-Math.min(1,Math.max(0,l.batchableShare||0))*m.batchDiscount);
}
export function cheapestMeeting(l:WorkloadLine):ModelInfo{
 const need=tierRank[minTier(l.taskType,l.quality)];
 return [...MODELS].filter(m=>tierRank[m.tier]>=need)
   .sort((a,b)=>effective(a,l)-effective(b,l))[0];
}
/**
 * Lever order (no double-counting — each lever applies only to the
 * remaining cost after previous levers):
 * 1 downgrade to cheapest model meeting quality tier
 * 2 prompt caching on repeated-prefix share of INPUT cost only
 * 3 batch discount on batchable share of remaining cost
 * 4 routing: assume 70% of remaining traffic can route to small tier
 *    (simple requests), 30% stays — only if quality is not frontier
 * 5 committed capacity: flat 20% off remaining (stated assumption)
 */
export function optimiseLine(l:WorkloadLine):LineResult{
 const cur=modelById(l.modelId), rec=cheapestMeeting(l);
 const current=blended(cur,l);
 let remaining=blended(rec,l);
 const downgrade=Math.max(0,current-remaining);
 // caching: saving on repeated input tokens at recommended model
 const inTok=l.requestsPerMonth*l.avgInputTokens;
 const cacheSaving=Math.min(remaining,
   inTok*clamp01(l.repeatedPrefixShare)*(rec.inputPerMTok-rec.cachedInputPerMTok)/1e6);
 remaining-=cacheSaving;
 const batchSaving=remaining*clamp01(l.batchableShare)*rec.batchDiscount;
 remaining-=batchSaving;
 let routingSaving=0;
 if(l.quality!=="frontier"){
   const small=[...MODELS].filter(m=>m.tier==="small").sort((a,b)=>effective(a,l)-effective(b,l))[0];
   const smallCost=blended(small,l);
   // 70% routed: saving proportional, capped at remaining
   routingSaving=Math.max(0,Math.min(remaining*0.7, 0.7*(remaining-smallCost)));
   remaining-=routingSaving;
 }
 const committedSaving=remaining*0.20; remaining-=committedSaving;
 const need=tierRank[minTier(l.taskType,l.quality)];
 const topThree=[...MODELS].filter(m=>tierRank[m.tier]>=need)
   .sort((a,b)=>effective(a,l)-effective(b,l)).slice(0,3);
 return {line:l,currentModel:cur,recommendedModel:rec,currentMonthly:current,
  optimisedMonthly:remaining,annualSavings:(current-remaining)*12,
  levers:{downgrade,caching:cacheSaving,batch:batchSaving,routing:routingSaving,committed:committedSaving},
  reason:`${rec.name} meets your ${l.quality} quality bar for ${l.taskType} at lower per-token prices.`,
  topThree};
}
const clamp01=(n:number)=>Math.min(1,Math.max(0,n||0));
export function optimise(lines:WorkloadLine[]){
 const results=lines.map(optimiseLine);
 const current=results.reduce((s,r)=>s+r.currentMonthly,0);
 const optimised=results.reduce((s,r)=>s+r.optimisedMonthly,0);
 return {results,currentMonthly:current,optimisedMonthly:optimised,
  monthlySavings:current-optimised,annualSavings:(current-optimised)*12};
}
