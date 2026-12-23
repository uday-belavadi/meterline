import { useEffect, useMemo, useState } from "react";
import { MODELS } from "./models";
import { optimise, type WorkloadLine } from "./costEngine";
import { parseHeuristic, validateParsed, MAX_INTAKE_CHARS, type ParsedLine } from "./parser";
import { encodeReport, decodeReport, loadSaved, saveReport, deleteSaved, type SavedReport } from "./share";
import { validEmail, submitLead, mailtoReport } from "./lead";

const blank = (): WorkloadLine => ({ id: crypto.randomUUID(), modelId: "gpt-5", requestsPerMonth: 50000,
  avgInputTokens: 1500, avgOutputTokens: 400, taskType: "chat", quality: "good-enough",
  repeatedPrefixShare: 0.4, batchableShare: 0.2 });
const money = (n: number) => "$" + n.toLocaleString(undefined, { maximumFractionDigits: 0 });
const EXAMPLE = "We run 200k support chat requests a month on Claude Sonnet, about 2000 input and 500 output tokens each. 60% share the same system prompt, 30% can wait overnight.";

function loadInitial(): { lines: WorkloadLine[]; inferred: Record<string, string[]>; notice: string } {
  const code = new URLSearchParams(location.search).get("r");
  if (code) {
    const d = decodeReport(code);
    if (d) return { lines: d, notice: "",
      inferred: Object.fromEntries(d.filter(l => l.inferred.length).map(l => [l.id, l.inferred])) };
    // Unreadable/unknown share code: say so instead of silently showing a
    // previous workload the recipient could mistake for the shared report.
    return { lines: [blank()], inferred: {},
      notice: "That share link could not be read, so this is a fresh default workload — not the shared report. Ask the sender to copy the link again." };
  }
  try {
    const s = localStorage.getItem("meterline-lines");
    if (s) { const d = decodeReport(encodeReport(JSON.parse(s))); if (d) return { lines: d, inferred: {}, notice: "" }; }
  } catch { /* corrupted storage falls through to the default */ }
  return { lines: [blank()], inferred: {}, notice: "" };
}

export default function App() {
  const [boot] = useState(loadInitial);
  const [lines, setLines] = useState<WorkloadLine[]>(boot.lines);
  const [inferred, setInferred] = useState<Record<string, string[]>>(boot.inferred);
  const [intake, setIntake] = useState("");
  const [parseMsg, setParseMsg] = useState("");
  const [parsing, setParsing] = useState(false);
  const [shareMsg, setShareMsg] = useState(boot.notice);
  const [saved, setSaved] = useState<SavedReport[]>(() => loadSaved());
  const [lead, setLead] = useState({ email: "", company: "", role: "", spendBand: "" });
  const [leadMsg, setLeadMsg] = useState("");

  useEffect(() => { localStorage.setItem("meterline-lines", JSON.stringify(lines)); }, [lines]);
  const out = useMemo(() => optimise(lines), [lines]);
  const set = (id: string, p: Partial<WorkloadLine>) =>
    setLines(ls => ls.map(l => (l.id === id ? { ...l, ...p } : l)));
  // Typed values can exceed min/max (e.g. 150%); clamp when the field loses
  // focus so the form shows the value the engine actually uses.
  const clampLine = (l: WorkloadLine) => set(l.id, {
    requestsPerMonth: Math.max(0, l.requestsPerMonth || 0),
    avgInputTokens: Math.max(0, l.avgInputTokens || 0),
    avgOutputTokens: Math.max(0, l.avgOutputTokens || 0),
    repeatedPrefixShare: Math.min(1, Math.max(0, l.repeatedPrefixShare || 0)),
    batchableShare: Math.min(1, Math.max(0, l.batchableShare || 0)) });

  const leverTotals = useMemo(() => {
    const t = { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
    for (const r of out.results) for (const k of Object.keys(t) as (keyof typeof t)[]) t[k] += r.levers[k];
    return t;
  }, [out]);
  const maxLever = Math.max(1, ...Object.values(leverTotals));

  async function runIntake() {
    setParsing(true); setParseMsg("");
    const apply = (parsed: ParsedLine[], note: string) => {
      setLines(parsed);
      setInferred(Object.fromEntries(parsed.map(l => [l.id, l.inferred])));
      setParseMsg(note);
    };
    try {
      const r = await fetch("/api/parse", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: intake.slice(0, MAX_INTAKE_CHARS) }) });
      const j = await r.json().catch(() => ({}));
      const valid = r.ok ? validateParsed(j) : null;
      if (valid) { apply(valid, "Parsed with AI — review the fields below (inferred ones are marked) before trusting the numbers."); return; }
      throw new Error(j.error || "AI parse unavailable");
    } catch (e) {
      const h = parseHeuristic(intake);
      if (h.lines.length) apply(h.lines, `${e instanceof Error ? e.message : "AI parse unavailable"} Showing a local estimate instead — review inferred fields below.`);
      else setParseMsg(h.warnings[0] || "Could not parse that — use the form below.");
    } finally { setParsing(false); }
  }

  const shareUrl = () => `${location.origin}${location.pathname}?r=${encodeReport(lines)}`;
  async function copyShare() {
    const url = shareUrl();
    history.replaceState(null, "", url);
    try { await navigator.clipboard.writeText(url); setShareMsg("Share link copied — it contains only the workload numbers, no email or company."); }
    catch { setShareMsg(url); }
  }

  async function sendLead() {
    if (!validEmail(lead.email)) { setLeadMsg("Enter a valid email."); return; }
    const payload = { ...lead, reportCode: encodeReport(lines), monthlySavings: out.monthlySavings,
      createdAt: new Date().toISOString() };
    try {
      const { stored } = await submitLead(payload);
      setLeadMsg(stored === "supabase"
        ? "Saved. Use “Email it to myself” to send yourself the report link."
        : "Saved on this device only (no backend configured yet). Use “Email it to myself” to send yourself the report link.");
    } catch { setLeadMsg("Could not save — try “Email it to myself” instead."); }
  }

  const inf = (id: string, field: string) =>
    inferred[id]?.includes(field) ? <span className="inferred">inferred — check</span> : null;

  return <main>
    <header className="hero">
      <h1>Meterline</h1>
      <p className="tag">What should your LLM workload actually cost?</p>
      <span className="badge">Free</span><span className="badge">No login</span><span className="badge">Instant breakdown</span>
    </header>

    <section className="card" aria-label="Describe your workload">
      <h2>Describe it in plain English</h2>
      <label>Your workload
        <textarea rows={3} maxLength={MAX_INTAKE_CHARS} value={intake} placeholder={EXAMPLE}
          onChange={e => setIntake(e.target.value)} />
      </label>
      <div className="row">
        <button onClick={runIntake} disabled={parsing || !intake.trim()}>{parsing ? "Parsing…" : "Parse my workload"}</button>
        <button className="secondary" onClick={() => setIntake(EXAMPLE)}>Try an example</button>
      </div>
      {parseMsg && <p className="note" role="status">{parseMsg}</p>}
      <p className="note">Or fill the form below directly. Costs are computed by deterministic code from published per-token prices — the AI only reads your description.</p>
    </section>

    {lines.map((l, idx) => <section className="card" key={l.id} aria-label={`Workload line ${idx + 1}`}>
      <div className="grid">
        <label>Current model {inf(l.id, "model")}<select value={l.modelId} onChange={e => set(l.id, { modelId: e.target.value })}>
          {MODELS.map(m => <option key={m.id} value={m.id}>{m.provider} — {m.name} ({m.tier})</option>)}</select></label>
        <label>Requests / month {inf(l.id, "requestsPerMonth")}<input type="number" min="0" value={l.requestsPerMonth} onChange={e => set(l.id, { requestsPerMonth: +e.target.value })} onBlur={() => clampLine(l)} /></label>
        <label>Avg input tokens {inf(l.id, "avgInputTokens")}<input type="number" min="0" value={l.avgInputTokens} onChange={e => set(l.id, { avgInputTokens: +e.target.value })} onBlur={() => clampLine(l)} /></label>
        <label>Avg output tokens {inf(l.id, "avgOutputTokens")}<input type="number" min="0" value={l.avgOutputTokens} onChange={e => set(l.id, { avgOutputTokens: +e.target.value })} onBlur={() => clampLine(l)} /></label>
        <label>Task type {inf(l.id, "taskType")}<select value={l.taskType} onChange={e => set(l.id, { taskType: e.target.value as WorkloadLine["taskType"] })}>
          <option value="chat">Chat</option><option value="classification">Classification / extraction</option>
          <option value="summarisation">Summarisation</option><option value="code">Code generation</option>
          <option value="rag">RAG / Q&amp;A</option><option value="agentic">Agentic / multi-step</option></select></label>
        <label>Quality {inf(l.id, "quality")}<select value={l.quality} onChange={e => set(l.id, { quality: e.target.value as WorkloadLine["quality"] })}>
          <option value="frontier">Must stay frontier</option><option value="good-enough">Good enough is fine</option>
          <option value="cheapest">Cheapest that works</option></select></label>
        <label>Repeated prefix % {inf(l.id, "repeatedPrefixShare")}<input type="number" min="0" max="100" value={Math.round(l.repeatedPrefixShare * 100)} onChange={e => set(l.id, { repeatedPrefixShare: +e.target.value / 100 })} onBlur={() => clampLine(l)} /></label>
        <label>Can wait 24h (batch) % {inf(l.id, "batchableShare")}<input type="number" min="0" max="100" value={Math.round(l.batchableShare * 100)} onChange={e => set(l.id, { batchableShare: +e.target.value / 100 })} onBlur={() => clampLine(l)} /></label>
      </div>
      {lines.length > 1 && <div className="row"><button className="secondary" onClick={() => setLines(lines.filter(x => x.id !== l.id))}>Remove line</button></div>}
    </section>)}
    <button className="secondary" onClick={() => setLines([...lines, blank()])}>+ Add workload line</button>

    <section className="card" aria-label="Results">
      <h2>Your breakdown</h2>
      <div className="headline">
        <div>Current spend<b>{money(out.currentMonthly)}/mo</b></div>
        <div>Optimised<b>{money(out.optimisedMonthly)}/mo</b></div>
        <div className="save">You could save<b>{money(out.annualSavings)}/year</b></div>
      </div>
      {out.monthlySavings > 1000
        ? <p><b>Talk to Meterline.</b> Savings over $1,000/month deserve a call — we will implement the switches with you.</p>
        : out.monthlySavings < 50
          ? <p>Honestly, you are already efficient — there is under $50/month on the table. Join the price-drop list below instead.</p>
          : null}
      <h3>Where the savings come from</h3>
      {(Object.entries(leverTotals) as [string, number][]).map(([k, v]) =>
        <div className="bar-row" key={k}><span>{k}</span>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(0, v / maxLever * 100)}%` }} /></div>
          <span>{money(v)}/mo</span></div>)}
      <p className="note">Levers apply in order — downgrade, caching, batch, routing, committed capacity (flat 20% assumed) — each only to the remaining cost, so nothing is double-counted.</p>
      {out.results.map(r => <div key={r.line.id}>
        <p><b>{r.currentModel.name} → {r.recommendedModel.name}</b> — {r.reason} ({money(r.currentMonthly)} → {money(r.optimisedMonthly)}/mo)</p>
        <table><thead><tr><th>Model</th><th>Tier</th><th>Input $/1M</th><th>Output $/1M</th><th>Trade-off</th></tr></thead>
          <tbody>{r.topThree.map(m => <tr key={m.id}><td>{m.provider} {m.name}</td><td>{m.tier}</td>
            <td>{m.inputPerMTok}</td><td>{m.outputPerMTok}</td>
            <td>{m.id === r.recommendedModel.id ? "Cheapest meeting your quality bar" : m.tier === "flagship" ? "Highest quality, highest price" : "Middle ground"}</td></tr>)}</tbody></table>
      </div>)}
      <div className="row">
        <button onClick={copyShare}>Copy shareable report link</button>
        <button className="secondary" onClick={() => setSaved(saveReport(`Report ${new Date().toLocaleDateString()}`, lines))}>Save report on this device</button>
      </div>
      {shareMsg && <p className="note" role="status">{shareMsg}</p>}
      {saved.length > 0 && <><h3>Saved reports</h3><ul>{saved.map(s =>
        <li key={s.id}>{s.name} — {new Date(s.savedAt).toLocaleString()}{" "}
          <button className="secondary" onClick={() => { const d = decodeReport(s.code); if (d) { setLines(d); setInferred(Object.fromEntries(d.filter(l => l.inferred.length).map(l => [l.id, l.inferred]))); } else setShareMsg("That saved report could not be read."); }}>Load</button>{" "}
          <button className="secondary" onClick={() => setSaved(deleteSaved(s.id))}>Delete</button></li>)}</ul></>}
    </section>

    <section className="card" aria-label="Email my report">
      <h2>Email me this report</h2>
      <div className="grid">
        <label>Email<input type="email" autoComplete="email" value={lead.email} onChange={e => { setLead({ ...lead, email: e.target.value }); setLeadMsg(""); }} /></label>
        <label>Company (optional)<input value={lead.company} onChange={e => setLead({ ...lead, company: e.target.value })} /></label>
        <label>Role (optional)<input value={lead.role} onChange={e => setLead({ ...lead, role: e.target.value })} /></label>
        <label>Monthly LLM spend (optional)<select value={lead.spendBand} onChange={e => setLead({ ...lead, spendBand: e.target.value })}>
          <option value="">Prefer not to say</option><option>Under $100</option><option>$100–$1,000</option>
          <option>$1,000–$10,000</option><option>Over $10,000</option></select></label>
      </div>
      <div className="row">
        <button onClick={sendLead}>Save my report</button>
        {validEmail(lead.email) && <a href={mailtoReport({ ...lead, reportCode: encodeReport(lines), monthlySavings: out.monthlySavings, createdAt: "" }, shareUrl())}>
          <button className="secondary" type="button">Email it to myself</button></a>}
      </div>
      {leadMsg && <p className="note" role="status">{leadMsg}</p>}
      <p className="note">We only ask for email after showing results. Shared links never contain your email or company.</p>
    </section>

    <footer>Meterline — estimates from published list prices verified 2026-12-21 (see <a href="https://github.com/uday-belavadi/meterline/blob/main/PRICING_SOURCES.md">PRICING_SOURCES.md</a>). Verify prices before switching production traffic.</footer>
  </main>;
}
