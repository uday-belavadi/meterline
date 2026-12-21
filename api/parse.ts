// Vercel serverless function: plain-English intake via an LLM.
// Keys live ONLY in server env vars (GEMINI_API_KEY or OPENAI_API_KEY);
// nothing secret reaches the client bundle. Without a key this returns
// 501 and the client falls back to its deterministic heuristic parser.
//
// Abuse protection: 2000-char input cap, per-IP rate limit (10/min,
// in-memory per instance), and a daily request cap (LLM_DAILY_CAP,
// default 200/day). At ~2k chars in / ~500 tokens out on a small model
// that keeps worst-case spend well under the $5/day assignment limit.
// When the cap is hit: 429 + client falls back to heuristic parsing.

const MODEL_IDS = ["gpt-5","gpt-5-mini","gpt-5-nano","claude-opus","claude-sonnet","claude-haiku",
 "gemini-pro","gemini-flash","gemini-flash-lite","mistral-large","mistral-medium","mistral-small",
 "deepseek-reasoner","deepseek-chat","deepseek-chat-lite","llama-405b-groq","llama-70b-groq","llama-8b-groq"];
const TASKS = ["chat","classification","summarisation","code","rag","agentic"];
const QUALITIES = ["frontier","good-enough","cheapest"];
const MAX_CHARS = 2000;

const hits = new Map<string, number[]>();
let dayKey = ""; let dayCount = 0;
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60_000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 10;
}
function dailyCapHit(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== dayKey) { dayKey = today; dayCount = 0; }
  dayCount += 1;
  return dayCount > Number(process.env.LLM_DAILY_CAP || 200);
}

const PROMPT = `Convert the user's LLM workload description into JSON only, no markdown.
Schema: {"lines":[{"modelId":one of ${JSON.stringify(MODEL_IDS)},"requestsPerMonth":number,
"avgInputTokens":number,"avgOutputTokens":number,"taskType":one of ${JSON.stringify(TASKS)},
"quality":one of ${JSON.stringify(QUALITIES)},"repeatedPrefixShare":number 0..1,
"batchableShare":number 0..1,"inferred":[field names you guessed]}]}
Rules: one line per distinct workload. If a field is not stated, use a sensible
default (50000 requests, 1500 input tokens, 400 output tokens, chat,
good-enough, 0.4 repeated prefix, 0.2 batchable) and list it in "inferred".
Never invent a model the user did not imply; default modelId "gpt-5" + inferred.
Output JSON only.`;

function validate(data: any): any[] | null {
  if (!data || !Array.isArray(data.lines) || !data.lines.length || data.lines.length > 10) return null;
  for (const o of data.lines) {
    if (!o || !MODEL_IDS.includes(o.modelId)) return null;
    if (!TASKS.includes(o.taskType) || !QUALITIES.includes(o.quality)) return null;
    for (const [k, min, max] of [["requestsPerMonth",0,1e9],["avgInputTokens",0,1e6],
      ["avgOutputTokens",0,1e6],["repeatedPrefixShare",0,1],["batchableShare",0,1]] as const) {
      if (typeof o[k] !== "number" || !Number.isFinite(o[k]) || o[k] < min || o[k] > max) return null;
    }
    o.inferred = Array.isArray(o.inferred) ? o.inferred.filter((x: any) => typeof x === "string").slice(0, 8) : [];
  }
  return data.lines;
}

async function callGemini(key: string, text: string): Promise<any> {
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${PROMPT}\n\nUser: ${text}` }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 800 } }) });
  if (!r.ok) throw new Error(`gemini ${r.status}`);
  const j: any = await r.json();
  return JSON.parse(j.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
}
async function callOpenAI(key: string, text: string): Promise<any> {
  const r = await fetch("https://api.openai.com/v1/chat/completions",
    { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "gpt-6-luna", temperature: 0, max_tokens: 800,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: PROMPT }, { role: "user", content: text }] }) });
  if (!r.ok) throw new Error(`openai ${r.status}`);
  const j: any = await r.json();
  return JSON.parse(j.choices?.[0]?.message?.content || "{}");
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return res.status(429).json({ error: "Too many requests — use the manual form for a minute." });
  const text = typeof req.body?.text === "string" ? req.body.text.slice(0, MAX_CHARS).trim() : "";
  if (!text) return res.status(400).json({ error: "Describe your workload first." });
  const gemini = process.env.GEMINI_API_KEY, openai = process.env.OPENAI_API_KEY;
  if (!gemini && !openai)
    return res.status(501).json({ error: "No LLM key configured on the server — heuristic parser used instead." });
  if (dailyCapHit())
    return res.status(429).json({ error: "Daily AI parse cap reached — heuristic parser used instead." });
  try {
    const data = gemini ? await callGemini(gemini, text) : await callOpenAI(openai!, text);
    const lines = validate(data);
    if (!lines) return res.status(502).json({ error: "AI returned invalid data — heuristic parser used instead." });
    return res.status(200).json({ lines, source: "llm" });
  } catch {
    return res.status(502).json({ error: "AI parse failed — heuristic parser used instead." });
  }
}
