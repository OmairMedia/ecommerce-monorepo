# 01 - What We Are Building

## Product Goal

We are building a reusable, headless-first e-commerce skeleton with three runtime apps:

1. `apps/client-web` - Nuxt 4 storefront
2. `apps/admin-panel` - Nuxt 4 operations/admin console
3. `apps/backend` - Fastify + Prisma + PostgreSQL API

The goal is to launch future stores quickly by reusing business modules and replacing UI/design as needed.

## Current Scope (Implemented)

### Core Platform

- Monorepo with `pnpm` + `turbo`
- Shared typed SDK package used by both Nuxt apps
- Backend modular routes under `/api/v1`

### Backend Functional Domains

- Auth and refresh token rotation
- RBAC and permission checks
- Catalog (products/categories)
- Cart lifecycle
- Checkout session lifecycle with inventory reservation
- Orders and admin order operations
- Payments (placeholder + Stripe adapter baseline)
- Shipping baseline:
  - `standard` and `anonymous` shipping method
  - shipment timeline events (`packed`, `out_for_delivery`, `delivered`)
- Notifications:
  - owner email/log notification for anonymous shipping orders
- Webhook reliability baseline:
  - Stripe signature verification
  - idempotency persistence and duplicate detection
  - retry-safe status model

### Frontend Functional Domains

- Storefront:
  - list products and product detail
  - cart page and checkout flow
  - shipping method selection (`standard` or `anonymous`)
- Admin:
  - login + token persistence
  - products and categories basic management
  - orders list/detail
  - status updates
  - shipment status and shipment timeline event management

## Design Principles

- Backend owns business logic and data integrity
- Frontends consume typed contracts, not ad hoc API calls
- External provider integration via adapters
- Incremental hardening (tests, migration discipline, observability)

## What Is Not Fully Done Yet

- Centralized monitoring and alert dashboards for transition/drift logs
- Full production webhook operations runbooks (automated replay tooling)
- Shipping provider integrations (currently manual/anonymous baseline + event timeline)

## How To Think About This Codebase

Treat this as a production-oriented skeleton, not a throwaway demo:

- keep modules separated,
- preserve typed interfaces,
- write migrations for data changes,
- and always validate with test + build before declaring done.
