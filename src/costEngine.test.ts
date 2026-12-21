import { describe,it,expect } from "vitest";
import { optimiseLine, optimise, type WorkloadLine } from "./costEngine";
const base:WorkloadLine={id:"1",modelId:"claude-opus",requestsPerMonth:100000,
 avgInputTokens:2000,avgOutputTokens:500,taskType:"chat",quality:"good-enough",
 repeatedPrefixShare:0.5,batchableShare:0.3};
describe("cost engine",()=>{
 it("current cost from list prices",()=>{ // Claude Opus 5.5: 200M in *$4 + 50M out *$20, per 1M
   expect(optimiseLine(base).currentMonthly).toBeCloseTo(800+1000,5);});
 it("optimised is cheaper than current",()=>{
   const r=optimiseLine(base); expect(r.optimisedMonthly).toBeLessThan(r.currentMonthly);});
 it("no double counting: levers sum to total saving",()=>{
   const r=optimiseLine(base); const sum=Object.values(r.levers).reduce((a,b)=>a+b,0);
   expect(sum).toBeCloseTo(r.currentMonthly-r.optimisedMonthly,5);});
 it("frontier quality keeps flagship tier, no routing",()=>{
   const r=optimiseLine({...base,quality:"frontier"});
   expect(r.recommendedModel.tier).toBe("flagship"); expect(r.levers.routing).toBe(0);});
 it("zero workload costs zero",()=>{
   const r=optimiseLine({...base,requestsPerMonth:0});
   expect(r.currentMonthly).toBe(0); expect(r.optimisedMonthly).toBe(0);});
 it("annual savings = 12x monthly",()=>{
   const o=optimise([base]); expect(o.annualSavings).toBeCloseTo(o.monthlySavings*12,5);});
 it("caching saving grows with repeated prefix share",()=>{
   const a=optimiseLine({...base,quality:"frontier",repeatedPrefixShare:0});
   const b=optimiseLine({...base,quality:"frontier",repeatedPrefixShare:0.9});
   expect(b.levers.caching).toBeGreaterThan(a.levers.caching);});
});
