# 09 - Testing, Release, and Next Work

## Test Layers in This Repo

### Backend unit/integration/e2e

- test runner: Vitest
- command: `corepack pnpm --filter @apps/backend test`

Current covered flows include:

- auth access resolution
- cart service behavior
- catalog query filtering
- order utility behavior
- full cart -> checkout -> payment -> order e2e
- checkout cancellation inventory release e2e
- admin order/shipment workflow e2e
- Stripe webhook sync and duplicate handling e2e

### SDK tests

- command: `corepack pnpm --filter @packages/api-sdk test`

### Frontend compile/runtime checks

- `corepack pnpm --filter client-web build`
- `corepack pnpm --filter admin-panel build`

## Pre-merge Validation Checklist

Before merging technical changes, run:

1. backend typecheck
2. backend tests
3. sdk tests
4. both frontend builds
5. migration apply (if schema changed)

## Deployment/Migration Order (Recommended)

1. Apply DB migrations first in target env
2. Deploy backend with matching Prisma client/schema
3. Deploy admin and client apps
4. Run smoke tests:
   - auth login/refresh
   - product listing
   - cart add/remove
   - checkout session create/cancel
   - payment webhook callback test
   - admin order and shipment event update

## Current High-Priority Next Steps

Based on `docs/progress.md` and latest implementation:

1. Apply all pending Phase 2/3 migrations in shared dev/staging
2. Wire observability logs into centralized monitoring + alerting
3. Add webhook operations runbook and replay tooling
4. Continue shipping provider abstraction beyond manual/anonymous baseline

## Where To Update Progress

Always update:

- `docs/progress.md`

After each meaningful implementation batch, document:

- what changed,
- what was verified,
- and what is next.

That keeps implementation and planning aligned for future contributors.
