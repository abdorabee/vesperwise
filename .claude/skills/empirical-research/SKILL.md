---
name: empirical-research
description: How to test an idea in VesperWise before building it. Use for scoring changes, new data sources, prompt changes, performance claims and bugs with an unclear cause.
---

# Empirical research

1. **Write the claim and what would disprove it**, with a number, before looking at results.
2. **Look at the real thing.** Read the installed package source, the live response or the stored rows. Docs and memory go stale.
3. **Run the cheapest test that could prove you wrong.**

| Idea | Cheapest test |
|------|---------------|
| Scoring change | Replay stored signals through both versions and compare bands, or use `score_shadow_results` |
| New data source | Fetch 20 known companies. Record coverage, freshness, cost per company and wrong matches |
| Prompt change | Same inputs through old and new, judged without labels. Count schema failures too |
| Faster code | Time before and after on the same input, several runs, report the spread |
| Bug | A failing test, or exact steps, that show the cause and not only the symptom |

4. **Report the result either way**: sample size, what was not tested, keep or drop.

Use `MOCK_SIGNALS=true` unless provider data is the thing being tested. Paid calls need a stated cap and the user's yes. Read production data as counts; do not write to it for an experiment.
