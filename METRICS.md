# Metrics
**North Star:** verified monthly savings identified per week — sum of
monthlySavings on reports where the user copies a share link or submits an
email. It ties product value (real money found) to intent (sharing/saving),
and it cannot be gamed by empty traffic.

Input metrics:
1. **Parse success rate** — % of intake submissions producing a reviewed
   form (AI or heuristic) without abandonment. Guards the top of funnel;
   a drop means the parser or copy is confusing people.
2. **Report share rate** — % of results views that copy a share link or save
   a report. This is the growth loop; target >15%.
3. **Qualified lead rate** — % of reports with >$1,000/mo savings that submit
   email / book a call. This is revenue; watch it separately from total
   leads so low-value signups do not hide a broken high-value path.

Guardrails: heuristic-fallback rate (LLM health/cost), daily parse spend
(hard cap), and pricing-data age (days since PRICING_SOURCES.md verified —
stale prices silently destroy trust). Review weekly; every metric above is
computable from events already implied by the UI, no invasive tracking.

Instrumentation plan: privacy-light event counts only (parse_started,
parse_succeeded_ai, parse_fallback, results_viewed, share_copied,
report_saved, lead_submitted with savings bucket — never raw workload text
or email in analytics). Review cadence: weekly founder review of North Star
+ three inputs; any input moving >20% week-on-week gets a written cause in
the build log. Kill criteria: if share rate stays under 5% after launch
traffic, the report itself is not valuable enough and features stop until
customer conversations explain why.
