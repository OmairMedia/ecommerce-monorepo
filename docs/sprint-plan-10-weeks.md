# Sprint Plan (10 Weeks)
## E-Commerce Skeleton Delivery Plan

Cadence: 10 weeks, 2-week sprint rhythm (5 sprints) with weekly milestones.

## Team assumptions
- 1 backend engineer
- 1 frontend engineer (both Nuxt apps)
- 1 fullstack/DevOps support (part-time)
- You handle design layer in parallel

---

## Sprint 0 (Week 1): Foundation Setup

## Objectives
- Monorepo bootstrapped
- Local infra works (Postgres + Redis)
- CI baseline running
- App skeletons created

## Deliverables
- [ ] Workspace structure (`apps/*`, `packages/*`, `infra/*`, `docs/*`)
- [ ] Backend project scaffold with module placeholders
- [ ] Nuxt 4 `client-web` scaffold
- [ ] Nuxt 4 `admin-panel` scaffold
- [ ] Shared packages scaffold (`api-sdk`, `ui-contracts`, `config`, `utils`)
- [ ] Docker Compose for local development
- [ ] CI pipeline: install, lint, typecheck, build

## Exit Criteria
- [ ] `pnpm dev` runs all three apps locally
- [ ] CI passes on fresh branch

---

## Sprint 1 (Weeks 2-3): Auth + Catalog Core

## Objectives
- Auth and RBAC foundation complete
- Catalog module complete enough for storefront listing and PDP
- Admin can manage product data

## Backend Scope
- [ ] Identity & Access module
- [ ] Catalog module (products, variants, categories, media)
- [ ] Initial migrations + seed data
- [ ] OpenAPI contract for auth/catalog endpoints

## Frontend Scope
- [ ] Admin login + protected routes
- [ ] Admin product/category CRUD pages (functional, unstyled acceptable)
- [ ] Storefront category listing page
- [ ] Storefront product detail page

## Testing
- [ ] Auth unit/integration tests
- [ ] Catalog integration tests
- [ ] Basic E2E: admin creates product -> appears in client app

## Exit Criteria
- [ ] Product draft/publish lifecycle works
- [ ] RBAC blocks unauthorized admin actions

---

## Sprint 2 (Weeks 4-5): Inventory + Cart + Checkout Start

## Objectives
- Prevent overselling with reservation logic
- Cart experience working for guest and user
- Checkout session flow established

## Backend Scope
- [ ] Inventory module with reservations
- [ ] Cart module (add/update/remove/merge)
- [ ] Checkout session module (addresses, totals skeleton)
- [ ] Pricing integration point for totals

## Frontend Scope
- [ ] Client cart page + mini cart state
- [ ] Guest cart persistence
- [ ] Checkout multi-step shell (address/shipping/payment placeholders)

## Testing
- [ ] Concurrency tests on stock reserve
- [ ] Cart merge tests
- [ ] E2E: browse -> add to cart -> begin checkout

## Exit Criteria
- [ ] Cart is stable across guest/login
- [ ] Stock reservation blocks invalid checkout quantities

---

## Sprint 3 (Weeks 6-7): Orders + Payments + Shipping

## Objectives
- Complete purchase flow end-to-end
- Payment provider adapter integrated
- Shipping selection and shipment lifecycle baseline

## Backend Scope
- [ ] Orders module + state machine
- [ ] Payments module + webhook idempotency
- [ ] Shipping module + rate abstraction
- [ ] Notification jobs for order/payment events

## Frontend Scope
- [ ] Checkout payment step integration
- [ ] Order success page
- [ ] Account order history/detail
- [ ] Admin order operations view

## Testing
- [ ] Webhook signature/idempotency tests
- [ ] Order transition tests
- [ ] E2E: paid checkout -> order created -> visible admin/customer

## Exit Criteria
- [ ] End-to-end paid order flow green
- [ ] Duplicate webhook events do not duplicate side effects

---

## Sprint 4 (Weeks 8-9): Promotions + CMS-lite + Hardening

## Objectives
- Add marketing flexibility
- Add editable content primitives
- Improve reliability/observability/security baseline

## Backend Scope
- [ ] Promotions/coupons module
- [ ] Content module (pages/banners/menus/SEO metadata)
- [ ] Settings + feature flags module
- [ ] Audit logging and observability improvements

## Frontend Scope
- [ ] Coupon input + discount breakdown in cart/checkout
- [ ] Dynamic home/page sections from content APIs
- [ ] Admin settings and feature toggles UI

## Testing
- [ ] Promotion rule tests
- [ ] Content publish visibility tests
- [ ] Security tests on protected endpoints/rate limits

## Exit Criteria
- [ ] Promotions reliably alter totals
- [ ] Basic CMS content edits are reflected on storefront

---

## Sprint 5 (Week 10): Reusability + Docs + Release Candidate

## Objectives
- Convert project into reusable skeleton
- Freeze v1 docs and onboarding
- Produce release candidate

## Scope
- [ ] Seed presets (e.g., fashion/electronics starter data)
- [ ] Generator templates for new module scaffolding
- [ ] Final docs pass across all files
- [ ] CI/CD deployment pipeline finalized
- [ ] Staging smoke suite

## Exit Criteria (v1 Definition of Done)
- [ ] Single command local bootstrap documented and tested
- [ ] Core e-commerce flow stable (browse -> pay -> fulfill baseline)
- [ ] Docs complete for architecture, modules, API, DB, bootstrap
- [ ] New storefront can be launched with config + minimal code edits

---

## Weekly Milestone Snapshot

- Week 1: Foundation complete
- Week 2: Auth complete
- Week 3: Catalog complete
- Week 4: Inventory complete
- Week 5: Cart/checkout session complete
- Week 6: Orders complete
- Week 7: Payments/shipping complete
- Week 8: Promotions/content complete
- Week 9: Hardening complete
- Week 10: Reusability + release candidate complete
