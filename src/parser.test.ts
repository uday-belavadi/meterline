import { describe,it,expect } from "vitest";
import { parseHeuristic, validateParsed } from "./parser";
import { encodeReport, decodeReport } from "./share";
import { validEmail, mailtoReport } from "./lead";

describe("heuristic parser",()=>{
 it("extracts model, volume, tokens, cache and batch shares",()=>{
   const r=parseHeuristic("200k support chat requests a month on Claude Sonnet, 2000 input tokens and 500 output tokens. 60% share the same system prompt, 30% can wait overnight.");
   expect(r.lines).toHaveLength(1);
   const l=r.lines[0];
   expect(l.modelId).toBe("claude-sonnet"); expect(l.requestsPerMonth).toBe(200000);
   expect(l.avgInputTokens).toBe(2000); expect(l.avgOutputTokens).toBe(500);
   expect(l.repeatedPrefixShare).toBeCloseTo(0.6); expect(l.batchableShare).toBeCloseTo(0.3);
 });
 it("marks guessed fields as inferred and splits lines",()=>{
   const r=parseHeuristic("50k classification calls on Gemini Flash\n10k code requests, must stay frontier");
   expect(r.lines).toHaveLength(2);
   expect(r.lines[0].taskType).toBe("classification");
   expect(r.lines[1].quality).toBe("frontier");
   expect(r.lines[0].inferred.length).toBeGreaterThan(0);
 });
 it("empty input yields no lines and a warning",()=>{
   const r=parseHeuristic("  "); expect(r.lines).toEqual([]); expect(r.warnings.length).toBe(1);
 });
});
describe("LLM output validation",()=>{
 const good={lines:[{modelId:"gpt-5",requestsPerMonth:1000,avgInputTokens:100,avgOutputTokens:50,
   taskType:"chat",quality:"cheapest",repeatedPrefixShare:0.2,batchableShare:0.1,inferred:["quality"]}]};
 it("accepts schema-valid output",()=>{ expect(validateParsed(good)).toHaveLength(1); });
 it("rejects unknown model, bad enum, out-of-range share, non-object",()=>{
   expect(validateParsed({lines:[{...good.lines[0],modelId:"made-up"}]})).toBeNull();
   expect(validateParsed({lines:[{...good.lines[0],taskType:"poetry"}]})).toBeNull();
   expect(validateParsed({lines:[{...good.lines[0],repeatedPrefixShare:2}]})).toBeNull();
   expect(validateParsed("nope")).toBeNull(); expect(validateParsed({lines:[]})).toBeNull();
 });
});
describe("share + lead",()=>{
 it("report round-trips through URL encoding without lead data",()=>{
   const lines=[{id:"x",modelId:"gpt-5",requestsPerMonth:12345,avgInputTokens:100,avgOutputTokens:50,
     taskType:"rag" as const,quality:"good-enough" as const,repeatedPrefixShare:0.5,batchableShare:0.25}];
   const code=encodeReport(lines); expect(code).not.toContain("@");
   const back=decodeReport(code)!; expect(back[0].requestsPerMonth).toBe(12345); expect(back[0].taskType).toBe("rag");
   expect(decodeReport("!!!not-base64!!!")).toBeNull();
 });
 it("email validation and mailto link",()=>{
   expect(validEmail("a@b.co")).toBe(true); expect(validEmail("a@b")).toBe(false); expect(validEmail("")).toBe(false);
   const m=mailtoReport({email:"a@b.co",reportCode:"x",monthlySavings:42,createdAt:""},"https://example.com/?r=x");
   expect(m.startsWith("mailto:a%40b.co")).toBe(true); expect(decodeURIComponent(m)).toContain("$42/month");
 });
});
