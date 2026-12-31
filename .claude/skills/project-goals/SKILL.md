---
name: project-goals
description: What matters most in VesperWise and how each goal is measured. Read when prioritizing work or when two goals conflict.
---

# Project goals

VesperWise tells B2B sales teams, with MENA first, which accounts are ready to buy and why.

The order below is a draft taken from the README, wiki and commit history. The user has not confirmed it. Treat it as a default, and ask before dropping work because of it.

| # | Goal | Measure | Where |
|---|------|---------|-------|
| 1 | A new user reaches a first score | Share of new `users` rows with `onboarding_completed`, then with a row in `scores` | Supabase |
| 2 | Scores can be trusted | Share of scores that are `complete`; outcomes in `score_outcomes` by band | Supabase |
| 3 | Billing is always right | No ledger mismatch, no unmapped Polar product | Ledger, webhook logs |
| 4 | Users pay and stay | Paid plans, renewals | Polar |

Measure 1 misses people who fail before a `users` row exists, such as a broken sign-up. Compare it with sign-ups in the Clerk dashboard.

## Not decided

Ask when one of these blocks a choice, then replace the line with the answer.

- Target numbers for each goal.
- Whether growth or score accuracy wins when they conflict.
- The date or milestone the current work is aimed at.
