export interface Lead{ email:string; company?:string; role?:string; spendBand?:string;
  reportCode:string; monthlySavings:number; createdAt:string }
export const validEmail=(e:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
/** Lead capture. Honest behaviour:
 *  - If VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set at build time,
 *    POST to Supabase REST table `leads` (RLS insert-only policy required).
 *  - Otherwise store locally only and say so in the UI. No fake "sent". */
export async function submitLead(lead:Lead):Promise<{stored:"supabase"|"local"}>{
  const url=import.meta.env?.VITE_SUPABASE_URL as string|undefined;
  const key=import.meta.env?.VITE_SUPABASE_ANON_KEY as string|undefined;
  if(url&&key){
    const r=await fetch(`${url}/rest/v1/leads`,{method:"POST",
      headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify({email:lead.email,company:lead.company||null,role:lead.role||null,
        spend_band:lead.spendBand||null,report_code:lead.reportCode,monthly_savings:lead.monthlySavings})});
    if(!r.ok)throw new Error(`Supabase insert failed (${r.status})`);
    return {stored:"supabase"};
  }
  const all=JSON.parse(localStorage.getItem("meterline-leads")||"[]");
  all.push(lead); localStorage.setItem("meterline-leads",JSON.stringify(all));
  return {stored:"local"};
}
export function mailtoReport(lead:Lead,shareUrl:string):string{
  const subject=encodeURIComponent("Your Meterline LLM cost report");
  const body=encodeURIComponent(`You could save about $${Math.round(lead.monthlySavings)}/month.\n\nYour report: ${shareUrl}\n\n— Meterline`);
  return `mailto:${encodeURIComponent(lead.email)}?subject=${subject}&body=${body}`;
}
