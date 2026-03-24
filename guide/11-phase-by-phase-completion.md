# 11 - Phase-by-Phase Completion Guide

This is the execution checklist mapped to `docs/plan.md` phases.

Use this file as the primary delivery tracker to complete the project from current state to production-ready baseline.

## Status Legend

- `DONE` - implemented and validated locally
- `IN PROGRESS` - partially complete or complete locally but pending shared-env rollout
- `PENDING` - not implemented yet

## Phase 0 - Foundation (Week 1)

Status: `DONE`

### Required outcomes

- monorepo scaffold
- workspace tooling
- app scaffolds
- backend baseline
- CI baseline hooks

### Current implementation check

- `pnpm` workspace configured in `pnpm-workspace.yaml`
- turbo tasks configured in `turbo.json`
- root scripts in `package.json`
- app packages exist and build:
  - `apps/backend`
  - `apps/client-web`
  - `apps/admin-panel`
- shared SDK package exists: `packages/api-sdk`

### Validation

```bash
corepack pnpm install
corepack pnpm --filter @apps/backend typecheck
corepack pnpm --filter @apps/backend test
corepack pnpm --filter client-web build
corepack pnpm --filter admin-panel build
```

## Phase 1 - Auth + Core Catalog (Weeks 2-3)

Status: `DONE`

### Backend completion checklist

- auth endpoints:
  - register
  - login
  - refresh (with rotation)
  - me
- role + permission persistence
- permission guard enforcement
- catalog read endpoints
- admin catalog/category write endpoints

### Frontend completion checklist

- admin login flow
- admin catalog/category management pages
- storefront product list and detail

### Remaining gaps

- optional hardening: forgot password/email verification/social auth (not blocking phase completion)

### Validation

```bash
corepack pnpm --filter @apps/backend test
corepack pnpm --filter admin-panel build
corepack pnpm --filter client-web build
```

## Phase 2 - Cart + Checkout + Orders (Weeks 4-5)

Status: `IN PROGRESS` (code done locally, shared env migration rollout pending)

### Backend completion checklist

- cart session/items lifecycle
- checkout session create/get/cancel/place-order
- inventory reservation and release behavior
- stock guards on cart item add/update
- order creation with snapshots
- admin order list/detail/status management

### Frontend completion checklist

- storefront cart + checkout flow
- admin order list + detail + status actions

### Migrations required in shared environments

- `20260324045710_phase2_cart_checkout_orders`
- `20260324055224_phase2_inventory_reservation`
- `20260324110000_phase2_payment_placeholder`

### Validation

```bash
corepack pnpm --filter @apps/backend test
corepack pnpm --filter @packages/api-sdk test
corepack pnpm --filter client-web build
corepack pnpm --filter admin-panel build
```

## Phase 3 - Payments + Shipping + Notifications (Weeks 6-7)

Status: `IN PROGRESS`

### Completed in current codebase

- payment provider abstraction (`placeholder`, `stripe`)
- payment intent create/confirm APIs
- Stripe webhook endpoint with signature verification
- webhook idempotency persistence and duplicate handling
- anonymous shipping method
- owner notification (SMTP/log fallback)
- shipment timeline (`packed`, `out_for_delivery`, `delivered`)
- admin shipment status and timeline event APIs/UI
- transition/drift observability logs baseline

### Still required for Phase 3 completion

- wire observability logs to centralized dashboards and alerting
- add webhook operations runbook and replay operational tooling
- add shipping provider adapter implementation beyond manual/anonymous mode

### Migrations required in shared environments

- `20260324142736_phase3_anonymous_shipping`
- `20260324144052_phase3_shipment_timeline`
- `20260324145141_phase3_webhook_idempotency`

### Validation

```bash
corepack pnpm --filter @apps/backend typecheck
corepack pnpm --filter @apps/backend test
corepack pnpm --filter @packages/api-sdk test
corepack pnpm --filter client-web build
corepack pnpm --filter admin-panel build
```

## Phase 4 - Promotions + CMS + SEO (Week 8)

Status: `PENDING`

### Required backend work

- promotions domain model and rules engine:
  - coupon codes
  - percentage/fixed discounts
  - validity windows
  - usage caps
- checkout pricing hook integration
- CMS-lite models and APIs:
  - pages
  - banners
  - menus
  - seo metadata entities

### Required client-web work

- homepage/content sections powered by CMS API
- SEO metadata integration per page/product/category
- sitemap/robots baseline generation strategy

### Required admin-panel work

- promotions management UI
- CMS content management UI
- SEO metadata editing UI

### Definition of done for phase

- promotion can be created in admin and correctly applied in checkout totals
- content blocks can be created in admin and rendered in storefront
- SEO metadata flows to page head tags for key routes

## Phase 5 - Hardening + Reusability (Weeks 9-10)

Status: `PENDING`

### Required backend/platform work

- audit log storage/query for sensitive admin actions
- feature flag and settings management APIs
- observability dashboards (latency/errors/checkout funnel/webhook drift)
- reliability runbooks:
  - migration deploy checklist
  - webhook failure/replay
- seed templates for multiple store archetypes

### Required frontend work

- admin audit log viewer
- settings/feature flag UI
- frontend behavior toggles via flags

### Reusability deliverables

- clear module extension points documented
- starter scripts for spinning a new store from skeleton
- contributor onboarding docs finalized (`guide/` + `docs/`)

### Definition of done for phase

- one new storefront variant can be launched by config + minimal code edits
- audit + observability + runbooks are operational and documented

## Cross-Phase Operational Checklist (Must Do)

Run this for every non-trivial change:

1. update schema + migration if data shape changed
2. update backend DTOs/routes
3. update SDK types/modules
4. update frontend composables/components
5. run backend typecheck + tests
6. run SDK tests
7. run both frontend builds
8. update `docs/progress.md`
9. update this phase guide if phase completion state changed

## Backend / Client / Admin Coverage Matrix

### Backend guide coverage

- architecture and modules: `guide/02-system-architecture.md`
- internals and flows: `guide/04-backend-deep-dive.md`
- DB/migrations: `guide/05-database-and-migrations.md`
- payments/shipping/webhooks/obs: `guide/08-payments-shipping-webhooks-observability.md`
- detailed API routes: `guide/10-api-reference-detailed.md`

### Client-web guide coverage

- app architecture and key files: `guide/07-frontend-apps.md`
- contract integration: `guide/06-api-contracts-and-sdk.md`

### Admin-panel guide coverage

- app architecture and key files: `guide/07-frontend-apps.md`
- auth/permissions and order/shipment workflows: `guide/04-backend-deep-dive.md` and `guide/10-api-reference-detailed.md`

## Immediate Action Plan From Current State

1. apply pending Phase 2 and Phase 3 migrations in shared dev/staging
2. wire transition/drift logs to monitoring + alerts
3. deliver Phase 4 promotions + CMS + SEO modules
4. complete Phase 5 hardening and reusability pack

When these four are done with validation and docs updates, the project can be treated as complete against `docs/plan.md`.
