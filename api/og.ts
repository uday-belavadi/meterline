// Dynamic Open Graph image (SVG) for shared reports: /api/og?savings=1234
// Savings only — never email/company. On static hosting without serverless
// functions this 404s and the static og.svg fallback in index.html applies
// only if the platform rewrites it; see README deploy notes.
export default function handler(req: any, res: any) {
  const raw = Number(req.query?.savings || 0);
  const savings = Number.isFinite(raw) ? Math.max(0, Math.min(10_000_000, Math.round(raw))) : 0;
  const annual = (savings * 12).toLocaleString("en-US");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#0b1220"/>
  <text x="80" y="180" font-family="Arial,sans-serif" font-size="64" font-weight="bold" fill="#ffffff">Meterline</text>
  <text x="80" y="300" font-family="Arial,sans-serif" font-size="44" fill="#cbd5e1">This workload could save</text>
  <text x="80" y="420" font-family="Arial,sans-serif" font-size="110" font-weight="bold" fill="#34d399">$${annual}/year</text>
  <text x="80" y="520" font-family="Arial,sans-serif" font-size="36" fill="#94a3b8">What should your LLM workload actually cost?</text>
</svg>`;
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.status(200).send(svg);
}
