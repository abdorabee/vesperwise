---
name: design-principles
description: How to choose between two good options in VesperWise. Read before picking a library, a fallback, a schema or a UI behavior, and before asking the user a design question.
---

# Design principles

Check here first. If the answer is missing, ask the user once and add it, with the date.

## Tradeoffs

- **Honest over impressive.** Say what the data supports. Missing evidence is "unavailable" or "unscorable", never a zero or a guess. Copy matches enforced limits.
- **Explainable over clever.** A score must be traceable to dated evidence. Fit is shown beside intent, never mixed into it.
- **The customer's credits over our convenience.** Cache hits are free, unscorable results return the credit, and concurrent work cannot overspend.
- **One source per fact.** Prices, credits and limits live in code and the UI reads them.
- **Fail visibly.** Unknown billing products return an error so Polar retries. A user row that cannot be saved shows an error page, not a form that loses input.

## Defaults

- Use what is installed before adding a dependency.
- API routes require auth unless listed as public. New dashboard sections are private.
- New scoring logic or data sources run in shadow mode first, behind a flag.
- Every external provider has a deterministic fallback, marked as one.
- Old behavior is removed, not kept beside the new one, unless a customer or stored data depends on it.

## Must never happen

- Charging twice, charging for a cache hit, or a negative balance.
- A signed-out visitor reading workspace data, or one workspace reading another's.
- The service-role key reaching the browser.
- Mock data shown as real in production.
- Changing scores for existing customers without a new scoring version.

## Decisions

Add dated answers here, newest first.
