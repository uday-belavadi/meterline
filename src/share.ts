import type { WorkloadLine } from "./costEngine";
/** Shareable report = workload state URL-encoded in ?r= . No email/company
 *  is ever put in the URL, so a shared link cannot leak lead data. */
export function encodeReport(lines: WorkloadLine[]): string {
  const slim=lines.map(({id:_id,...rest})=>rest);
  const json=JSON.stringify(slim);
  const b64=btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
export function decodeReport(code: string): WorkloadLine[] | null {
  try{
    const b64=code.replace(/-/g,"+").replace(/_/g,"/");
    const json=decodeURIComponent(escape(atob(b64)));
    const raw=JSON.parse(json);
    if(!Array.isArray(raw)||!raw.length||raw.length>10)return null;
    return raw.map((r,i)=>{
      if(!r||typeof r.modelId!=="string")throw new Error("bad");
      const n=(v:unknown,d:number)=>typeof v==="number"&&Number.isFinite(v)?v:d;
      return {id:`shared-${i}`,modelId:r.modelId,requestsPerMonth:n(r.requestsPerMonth,0),
        avgInputTokens:n(r.avgInputTokens,0),avgOutputTokens:n(r.avgOutputTokens,0),
        taskType:r.taskType,quality:r.quality,
        repeatedPrefixShare:Math.min(1,Math.max(0,n(r.repeatedPrefixShare,0))),
        batchableShare:Math.min(1,Math.max(0,n(r.batchableShare,0)))} as WorkloadLine;
    });
  }catch{return null;}
}
export interface SavedReport{ id:string; name:string; savedAt:string; code:string }
const KEY="meterline-reports";
export function loadSaved():SavedReport[]{try{return JSON.parse(localStorage.getItem(KEY)||"[]");}catch{return[];}}
export function saveReport(name:string,lines:WorkloadLine[]):SavedReport[]{
  const all=[{id:crypto.randomUUID(),name:name||"Untitled report",savedAt:new Date().toISOString(),code:encodeReport(lines)},...loadSaved()].slice(0,20);
  localStorage.setItem(KEY,JSON.stringify(all)); return all;
}
export function deleteSaved(id:string):SavedReport[]{
  const all=loadSaved().filter(r=>r.id!==id); localStorage.setItem(KEY,JSON.stringify(all)); return all;
}
