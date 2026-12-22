import type { Quality, TaskType, WorkloadLine } from "./costEngine";
import { MODELS } from "./models";
/** Shareable report = workload state URL-encoded in ?r= . No email/company
 *  is ever put in the URL, so a shared link cannot leak lead data. */
export interface SharedLine extends WorkloadLine { inferred: string[] }
const TASKS: TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const QUALITIES: Quality[] = ["frontier", "good-enough", "cheapest"];
export function encodeReport(lines: (WorkloadLine & { inferred?: string[] })[]): string {
  const slim = lines.map(l => ({ modelId: l.modelId, requestsPerMonth: l.requestsPerMonth,
    avgInputTokens: l.avgInputTokens, avgOutputTokens: l.avgOutputTokens,
    taskType: l.taskType, quality: l.quality,
    repeatedPrefixShare: l.repeatedPrefixShare, batchableShare: l.batchableShare,
    ...(l.inferred?.length ? { inferred: l.inferred } : {}) }));
  const json = JSON.stringify(slim);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/** Decode a share code. The code is untrusted input (anyone can craft one),
 *  so it gets the same validation as LLM parse output: known model ids and
 *  task/quality enums only (otherwise null, so the caller can say the link
 *  is unreadable instead of silently showing something else), numbers
 *  clamped to sane ranges — a crafted link must not produce negative spend
 *  or savings larger than the bill. */
export function decodeReport(code: string): SharedLine[] | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(b64)));
    const raw = JSON.parse(json);
    if (!Array.isArray(raw) || !raw.length || raw.length > 10) return null;
    const ids = new Set(MODELS.map(m => m.id));
    return raw.map((r, i) => {
      if (!r || typeof r.modelId !== "string" || !ids.has(r.modelId)) throw new Error("bad");
      if (!TASKS.includes(r.taskType) || !QUALITIES.includes(r.quality)) throw new Error("bad");
      const clamp = (v: unknown, max: number) =>
        typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0;
      const inferred = Array.isArray(r.inferred)
        ? r.inferred.filter((x: unknown) => typeof x === "string").slice(0, 8) as string[] : [];
      return { id: `shared-${i}`, modelId: r.modelId,
        requestsPerMonth: clamp(r.requestsPerMonth, 1e9),
        avgInputTokens: clamp(r.avgInputTokens, 1e6),
        avgOutputTokens: clamp(r.avgOutputTokens, 1e6),
        taskType: r.taskType as TaskType, quality: r.quality as Quality,
        repeatedPrefixShare: clamp(r.repeatedPrefixShare, 1),
        batchableShare: clamp(r.batchableShare, 1), inferred };
    });
  } catch { return null; }
}
export interface SavedReport { id: string; name: string; savedAt: string; code: string }
const KEY = "meterline-reports";
export function loadSaved(): SavedReport[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(r => r && typeof r.id === "string" && typeof r.code === "string")
      .map(r => ({ id: r.id, name: typeof r.name === "string" ? r.name : "Untitled report",
        savedAt: typeof r.savedAt === "string" ? r.savedAt : "", code: r.code }));
  } catch { return []; }
}
export function saveReport(name: string, lines: WorkloadLine[]): SavedReport[] {
  const all = [{ id: crypto.randomUUID(), name: name || "Untitled report", savedAt: new Date().toISOString(), code: encodeReport(lines) }, ...loadSaved()].slice(0, 20);
  localStorage.setItem(KEY, JSON.stringify(all)); return all;
}
export function deleteSaved(id: string): SavedReport[] {
  const all = loadSaved().filter(r => r.id !== id); localStorage.setItem(KEY, JSON.stringify(all)); return all;
}
