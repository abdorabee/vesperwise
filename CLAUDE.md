# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

README is the source of truth if this file drifts.

## Before you decide or ship

- Choosing between options: `.claude/skills/design-principles`, `project-goals`, `empirical-research`. If they do not answer it, ask once and record the answer there.
- Building, reviewing and landing a change: `.claude/skills/factory`.
- Rules that code can check are not repeated here. They live in `eslint.config.mjs` and `lib/repo-rules.test.ts` (stack, brand color, service-role client, provisioning failures, Clerk redirects) and `lib/route-access.test.ts` (private pages). Add new ones there, not in this file.

## Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
npm test         # Vitest, one run
```

## Environment Variables

Create a `.env.local` file with:

```
# Supabase (Postgres + RLS only — not auth)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# OpenRouter (score reasoning + chat copilot; deterministic fallback if unset)
OPENROUTER_API_KEY=

# Supabase-backed cache (optional local test bypass)
CACHE_DISABLED=false

# Polar.sh (payment gateway)
POLAR_ACCESS_TOKEN=
POLAR_WEBHOOK_SECRET=
POLAR_PRODUCT_STARTER=
POLAR_PRODUCT_PLUS=
POLAR_PRODUCT_GROWTH=
POLAR_PRODUCT_PRO=
POLAR_PRODUCT_TOPUP_25=
POLAR_PRODUCT_TOPUP_70=
POLAR_PRODUCT_TOPUP_140=

# Signal sources (only needed when MOCK_SIGNALS=false)
EXPLORIUM_API_KEY=
GNEWS_API_KEY=
BUILTWITH_API_KEY=
OPEN_PAGE_RANK_API_KEY=
APIFY_API_KEY=
GITHUB_TOKEN=

# treg fallback data layer (shadow by default; see docs/wiki/tech-stack.md)
TREG_TOKEN=
TREG_FALLBACK_SHADOW_MODE=true
TREG_PROMOTED_SIGNALS=

# Resend (contact form). Production requires both; outside production the send is skipped and only metadata is logged.
RESEND_API_KEY=
CONTACT_TO_EMAIL=

# Dev mode — use mock signals instead of real API calls
MOCK_SIGNALS=true
```

Set `MOCK_SIGNALS=true` to skip all external signal API calls during development.

## Architecture Overview

**VesperWise** is a B2B sales intelligence platform that scores companies by purchase intent. It is a Next.js 16 App Router application.

### Core Scoring Pipeline (`app/api/v1/score/route.ts`)

1. Authenticate the Clerk session or SHA-256-hashed API key and canonicalize the company domain
2. Check user credits in `users` table
3. Check the Supabase-backed cache (personalized; skipped when `CACHE_DISABLED=true`)
4. Fetch signals in parallel (funding, hiring, news, technology, plus web/GitHub context)
5. Compute weighted intent score 0–100 via `lib/scorer.ts`
6. Generate AI summary + recommended action via `lib/reasoning.ts` (OpenRouter)
7. Persist to `scores` / score runs and deduct 1 credit

### Signal Weights (`lib/scorer.ts`)

Weights are `TRIGGER_WEIGHTS`, normalized over their total. The four time-bound triggers are funding, hiring, news and technology.

Web and GitHub are context only; they do not add to the score.

Score decays 15% per month from `latestSignalDate`. Bands: HOT ≥75, WARM ≥50, COLD <50.

### Key Libraries

- `lib/types.ts` — all shared types and plan constants (`PLAN_CREDITS`, `PLAN_WATCHLIST_LIMIT`, `PLAN_RATE_LIMIT`)
- `lib/supabase.ts` — `createSupabaseAdmin()` (service role, bypasses RLS). There is no cookie Supabase auth client; identity is Clerk.
- `lib/user-provisioning.ts` — creates the `users` row for a Clerk id
- `lib/auth-routes.ts` — the paths and redirects handed to Clerk
- `lib/cache.ts` — Supabase-backed cache; all cache operations are no-ops when `CACHE_DISABLED=true`
- `lib/reasoning.ts` — OpenRouter wrapper; falls back to a mock summary if `OPENROUTER_API_KEY` is not set
- `lib/signals/mock.ts` — deterministic mock signals seeded by domain string (used when `MOCK_SIGNALS=true`)

### Route Groups

- `app/(auth)/` — login, signup pages (unauthenticated layout). `/signup/continue` finishes a Google sign-up that still needs consent to the terms
- `app/(dashboard)/` — dashboard, score, watchlist, bulk, api-keys, billing pages (authenticated layout)
- `app/api/v1/` — public REST API (score single, bulk score, watchlist, prioritize)
- `app/api/billing/` — Polar.sh checkout, top-up, and webhook handler
- `app/api/user/` — API key and profile management

### Auth & Middleware

`proxy.ts` exports the middleware function (named `proxy`, not `middleware`) that runs `clerkMiddleware` and protects the paths `lib/route-access.ts` marks private (signed-out page visits go through `auth.protect()`). `/onboarding` is public only when `VERCEL_ENV !== "production"`.

User identity is a Clerk `user_*` text id stored on `public.users.id`. `ensureUserRecord` upserts that row. Profile `PUT` must update an existing row; a 0-row update is a 404, not success.

Signed-in browser tests: `TEST_LOGIN_*` may hit Clerk MFA. Prefer a new signup on `/signup` (custom form, not `accounts.dev`). Open a temp inbox (`https://temp-mail.org` or `https://www.guerrillamail.com`), copy the address that appears, submit signup, then read the 6-digit Clerk code from the inbox below. Submit verify once and wait for `/dashboard`. Do not open `/onboarding` while signed out — outside production it is a read-only preview (`preview@example.com`).

### Billing Model

Plans are the keys of `PLAN_CREDITS` in `lib/types.ts`; `agency` is granted, not sold. Credits are reset on subscription change (via Polar webhook `subscription.created`/`subscription.updated`). One-time top-ups increment credits without changing plan (via `order.paid` webhook). Credits are deducted per score request. Bulk jobs deduct credits equal to the company count upfront.

### Bulk Jobs

`app/api/v1/score/bulk/route.ts` scores the submitted companies, debits one credit per scored company (cache hits are free), and stops the job when credits run out. Max 1,000 companies per job, max 3 concurrent jobs per user. Free and Starter cannot run bulk jobs.

### UI Components

`components/ui/` — shadcn/ui components. `components/dashboard/` — dashboard shell: grouped collapsible sidebar (`app-sidebar.tsx`, nav from `nav-config.ts`), status bar, and the `ShellList` / `ShellPanel` slots pages fill (`components/dashboard/shell/`). `components/account-panel/` — shared account panel opened via `?account=<domain>`. `components/landing/` — marketing landing page. See `docs/wiki/dashboard-layout.md`.
