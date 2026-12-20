# Unit economics
Assumptions (stated, not hidden): free tool; revenue from (a) paid
implementation/audit engagements for high-savings teams and (b) later, a
monitoring subscription. Costs: hosting ~$20/mo at small scale, LLM parsing
capped under $5/day by design (daily cap + heuristic fallback), pricing-data
maintenance is founder time.

Math to $1M ARR in 18 months: $1M ARR = ~$83k/month. Path A (services-led):
implementation engagement $2,500 average, 2 per week = ~$21k/month — not
enough alone. Path B (subscription): price-drop/monitoring alerts at
$49/month per workspace; 1,700 workspaces = $83k/month. Blended realistic
path: month 6 — 300 subscribers ($14.7k) + 6 engagements ($15k) ≈ $30k/mo;
month 12 — 900 subscribers ($44k) + 8 engagements ($20k) ≈ $64k/mo;
month 18 — 1,400 subscribers ($68.6k) + 6 engagements ($15k) ≈ $84k/mo ≈
$1M ARR run-rate. That needs ~3% free→paid conversion on ~45k cumulative
workspaces, or ~2,500 new reports/month at 20% email capture and 6%
capture→paid — aggressive but the right order of magnitude for a viral
calculator; if conversion is 1%, the same traffic yields ~$330k ARR and the
business is services-led instead. Gross margin: parsing/hosting under 5% of
revenue at these volumes; the real cost is support and pricing updates.
Key risks: providers bundling optimisation advice free, price data going
stale (trust death), and savings claims being wrong — mitigated by
deterministic math, sourced prices, and conservative levers.

Sensitivity: the model breaks if (a) average identified savings are mostly
under $50/month, because then nobody books a call and alerts feel worthless —
the fix is targeting teams already spending $500+/month, not all AI users;
(b) email capture stays under 5%, starving both revenue paths — the fix is
the emailed report being genuinely useful (PDF-style breakdown, price-change
diffs), not dark patterns; (c) parsing costs grow with abuse — already capped
by rate limit + daily cap + heuristic fallback, worst case ~$150/month.
Break-even at founder scale is roughly 40 subscribers or one engagement a
month, which is why services-first is the safe sequence: engagements fund the
months while the subscription base compounds. Churn assumption for alerts:
5%/month (people cancel when prices stop moving); at that churn, 1,400
subscribers needs ~70 net adds/month just to stand still, so the share loop
must keep producing — another reason the free tool stays ungated.
