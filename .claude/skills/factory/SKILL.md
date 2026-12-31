---
name: factory
description: How a change is built, reviewed and landed in VesperWise. Use when implementing a feature or fix, reviewing agent work, merging pull requests, or improving a rule or skill.
---

# Factory

Decide, enforce, split, land, improve.

## 1. Decide

Read `design-principles`, `project-goals` and `empirical-research` before asking a question. An answer that is not there gets asked once, then written there.

## 2. Enforce

A rule that code can check becomes a check: a type first, then ESLint, then `lib/repo-rules.test.ts`. Delete the sentence it replaces. Break the rule on purpose once and see the check fail before trusting it.

## 3. Split

Whoever wrote the change does not approve it.

- **Normal change:** one builder, one fresh reviewer who gets the diff and the goal, not the builder's reasoning.
- **Auth, billing, credits, scoring or migrations:** with the user's agreement to the extra cost, two builders who cannot see each other's work, then two reviewers on different models who are not told who wrote what.
- Only a bug someone can reproduce blocks. Two rounds at most, then the user decides.
- For user-facing work, walk the path as a new user, a returning user and a signed-out visitor, including the error and refresh cases.

## 4. Land

- Changes reach `master` by pull request, with lint, tests and build passing on the exact commit.
- Merge at most three at a time. If the result is red, split the group to find the bad one, send it back and land the rest.
- Agents do not merge unless the user asked for that merge.
- Migrations land alone.

## 5. Improve

When something annoys you twice, change one rule. Run the old and new wording on the same tasks, with a judge who is not told which is which. Keep it only if it wins; no difference means delete it.
