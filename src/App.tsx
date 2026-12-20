import { useEffect,useMemo,useState } from "react";
import { MODELS } from "./models";
import { optimise, type WorkloadLine } from "./costEngine";
const blank=():WorkloadLine=>({id:crypto.randomUUID(),modelId:"gpt-5",requestsPerMonth:50000,
 avgInputTokens:1500,avgOutputTokens:400,taskType:"chat",quality:"good-enough",
 repeatedPrefixShare:0.4,batchableShare:0.2});
export default function App(){
 const [lines,setLines]=useState<WorkloadLine[]>(()=>{
   try{const s=localStorage.getItem("meterline-lines"); if(s) return JSON.parse(s);}catch{}
   return [blank()];});
 useEffect(()=>{localStorage.setItem("meterline-lines",JSON.stringify(lines));},[lines]);
 const out=useMemo(()=>optimise(lines),[lines]);
 const set=(id:string,p:Partial<WorkloadLine>)=>setLines(ls=>ls.map(l=>l.id===id?{...l,...p}:l));
 const money=(n:number)=>"$"+n.toLocaleString(undefined,{maximumFractionDigits:0});
 return <main>
  <h1>Meterline</h1><p>What should your LLM workload actually cost?</p>
  {lines.map(l=><section className="card" key={l.id}><div className="grid">
   <label>Current model<select value={l.modelId} onChange={e=>set(l.id,{modelId:e.target.value})}>
    {MODELS.map(m=><option key={m.id} value={m.id}>{m.provider} — {m.name}</option>)}</select></label>
   <label>Requests / month<input type="number" value={l.requestsPerMonth} onChange={e=>set(l.id,{requestsPerMonth:+e.target.value})}/></label>
   <label>Avg input tokens<input type="number" value={l.avgInputTokens} onChange={e=>set(l.id,{avgInputTokens:+e.target.value})}/></label>
   <label>Avg output tokens<input type="number" value={l.avgOutputTokens} onChange={e=>set(l.id,{avgOutputTokens:+e.target.value})}/></label>
   <label>Task type<select value={l.taskType} onChange={e=>set(l.id,{taskType:e.target.value as WorkloadLine["taskType"]})}>
    {["chat","classification","summarisation","code","rag","agentic"].map(t=><option key={t}>{t}</option>)}</select></label>
   <label>Quality<select value={l.quality} onChange={e=>set(l.id,{quality:e.target.value as WorkloadLine["quality"]})}>
    <option value="frontier">Must stay frontier</option><option value="good-enough">Good enough is fine</option>
    <option value="cheapest">Cheapest that works</option></select></label>
   <label>Repeated prefix %<input type="number" min="0" max="100" value={l.repeatedPrefixShare*100} onChange={e=>set(l.id,{repeatedPrefixShare:+e.target.value/100})}/></label>
   <label>Can wait 24h (batch) %<input type="number" min="0" max="100" value={l.batchableShare*100} onChange={e=>set(l.id,{batchableShare:+e.target.value/100})}/></label>
  </div></section>)}
  <button onClick={()=>setLines([...lines,blank()])}>+ Add workload line</button>
  <section className="card"><h2>Results</h2>
   <p>Current: <b>{money(out.currentMonthly)}/mo</b> → Optimised: <b>{money(out.optimisedMonthly)}/mo</b></p>
   <p>You could save <b>{money(out.annualSavings)}/year</b>.</p>
   {out.monthlySavings>1000?<p><b>Talk to Meterline</b> — savings this size deserve a call.</p>
    :out.monthlySavings<50?<p>Honestly, you are already efficient. Join the price-drop list instead.</p>:null}
   {out.results.map(r=><div key={r.line.id}><p>{r.currentModel.name} → {r.recommendedModel.name}: {r.reason}</p>
    <p>Levers — downgrade {money(r.levers.downgrade)}, caching {money(r.levers.caching)},
     batch {money(r.levers.batch)}, routing {money(r.levers.routing)}, committed {money(r.levers.committed)}</p>
    <p>Top 3: {r.topThree.map(m=>`${m.name} (${m.tier})`).join(" · ")}</p></div>)}
  </section>
 </main>;
}
