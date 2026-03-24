# Project Progress

Last updated: 2026-03-24

## Overall Status

- Current phase: Phase 3 in progress (webhook reliability + observability baseline now implemented locally)
- Completion estimate for Phase 1 scope: ~100%
- Completion estimate for Phase 2 scope: ~100% (local environment)
- Architecture direction is stable and implementation is now running code, not just planning docs.

## Completed

### Workspace and Foundations
- Monorepo initialized with `pnpm` workspace + `turbo` pipeline
- Core folder layout in place (`apps`, `packages`, `infra`, `docs`)
- Shared package placeholders created

### Backend (Node.js + Fastify + Prisma)
- Backend app scaffolded and compiling
- Environment validation plugin added
- Prisma client plugin added
- JWT auth plugin and auth middleware added
- Auth routes implemented:
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
  - `POST /api/v1/auth/refresh`
  - `GET /api/v1/auth/me`
- Catalog routes implemented:
  - public products/categories listing and product detail
  - admin create/update/publish product
  - admin category CRUD
- RBAC enforcement added for admin routes (admin role required)
- Permission-based guards implemented for module-level access controls
- Health endpoint added (`GET /api/v1/health`)
- Cart APIs implemented (`session`, `get`, `add/update/remove items`)
- Checkout APIs implemented (`create`, `get`, `cancel`, `place-order`)
- Payments placeholder APIs implemented (`create intent`, `confirm intent`)
- Admin order APIs implemented (`list`, `detail`, `status update`)

### Database
- Prisma schema implemented for:
  - users, roles, user_roles, refresh_tokens
  - products, variants, categories, product_categories
  - carts, cart_items, checkout_sessions, orders, order_items
  - payment_intents (placeholder)
- Seed script added with:
  - default roles (`admin`, `customer`)
  - default category
  - starter product
  - local admin user (`admin@local.test`)

### Frontend Apps (Nuxt 4)
- `client-web` scaffolded and building
- `admin-panel` scaffolded and building

Client Web:
- Product listing page
- Product detail page
- Category filter UI wired to query params
- Cart page and checkout page
- Checkout flow wired with payment placeholder then order placement

Admin Panel:
- Login page
- Route auth middleware
- Product list page
- Create product page
- Publish product action
- Category management page (create/update/delete)
- Orders management pages (list/detail/status updates)

### Shared API SDK
- `@packages/api-sdk` created and wired to both frontends
- Shared typed modules implemented:
  - auth module
  - catalog module
  - cart module
  - checkout module
  - orders module
- Frontends switched from raw ad hoc fetch calls to SDK usage

### Infrastructure
- Local Docker Compose created for PostgreSQL + Redis

## In Progress

- Applying new Phase 2 migrations to shared dev/staging environments.
- Applying new Phase 3 migrations (`phase3_anonymous_shipping`, `phase3_shipment_timeline`) in shared dev/staging environments.
- Applying new Phase 3 webhook reliability migration (`phase3_webhook_idempotency`) in shared dev/staging environments.

## Newly Completed (Session Update)

- Refresh token rotation implemented in backend refresh endpoint.
- Shared SDK now supports automatic access-token refresh on 401.
- Admin panel now persists both access and refresh tokens and auto-updates them.
- Added finer-grained backend permissions and permission-based route guards.
- Added automated tests for auth access resolution, RBAC permission utilities, catalog filtering, and SDK refresh behavior.
- Implemented cart APIs and client cart shell flow.
- Implemented checkout session and place-order backend flow with totals snapshots.
- Implemented admin order listing/detail/status management and supporting SDK methods.
- Added cart/order utility tests and finalized Phase 2 kickoff scope document.
- Created and applied Prisma migration `20260324045710_phase2_cart_checkout_orders` on local database.
- Revalidated backend compile/tests after migration.
- Added backend E2E test for full cart -> checkout -> order flow with Fastify inject.
- Implemented inventory reservation and stock validation during checkout flow.
- Added stock guards to cart add/update item endpoints.
- Created and applied Prisma migration `20260324055224_phase2_inventory_reservation` on local database.
- Revalidated backend typecheck, build, and tests after inventory changes.
- Added payment intent placeholder model and APIs.
- Added checkout cancellation path that releases reserved inventory.
- Added E2E tests for admin order workflow (permissions + status transitions).
- Added E2E tests for checkout cancellation and inventory release.
- Created and applied Prisma migration `20260324110000_phase2_payment_placeholder` on local database.
- Revalidated backend + SDK tests and both frontend builds.
- Added payment provider abstraction with configurable backend adapter selection (`placeholder` or `stripe`).
- Added Stripe starter integration for payment intent create/retrieve/confirm using `stripe` SDK.
- Updated payment intent API responses to include optional `clientSecret` for provider-driven checkout UI integration.
- Added backend env configuration for `PAYMENT_PROVIDER` and `STRIPE_SECRET_KEY`.
- Revalidated backend typecheck/tests and API SDK tests after payment provider integration.
- Added `ShippingMethod` (`standard` / `anonymous`) to checkout sessions and orders.
- Added checkout support for anonymous shipping without requiring shipping address fields.
- Added owner order notification email flow for anonymous shipping orders (SMTP-backed with log fallback when SMTP is not configured).
- Added admin shipment status endpoint (`PUT /api/v1/admin/orders/:id/shipment-status`) with `pending`/`delivered` semantics.
- Updated admin orders UI to show shipping method + shipment status and allow marking shipments delivered.
- Updated client checkout UI to allow selecting standard vs anonymous shipping.
- Created and applied Prisma migration `20260324142736_phase3_anonymous_shipping` on local database.
- Revalidated backend typecheck/tests, SDK tests, and both frontend builds after shipping workflow changes.
- Added shipment timeline model/events and admin APIs (`list/create shipment events`).
- Added admin order detail shipment timeline UI with actions for `packed`, `out_for_delivery`, and `delivered` events.
- Added Stripe webhook endpoint with signature verification (`POST /api/v1/payments/webhooks/stripe`) and payment/order state sync.
- Added raw-body webhook support for Stripe signature validation in Fastify.
- Added backend E2E test coverage for Stripe webhook success sync flow.
- Created and applied Prisma migration `20260324144052_phase3_shipment_timeline` on local database.
- Revalidated backend typecheck/tests (including new webhook + shipment timeline tests), SDK tests, and frontend builds.
- Added webhook idempotency persistence (`WebhookEvent`) with provider+event unique keys, attempts tracking, and processed/ignored/failed status lifecycle.
- Added duplicate webhook short-circuit behavior and retry-safe failed-event reprocessing path.
- Added state drift/error observability logs for unmatched webhook intents and core checkout/payment/order/shipment transitions.
- Added E2E assertion for duplicate Stripe webhook handling and persisted webhook event status.
- Created and applied Prisma migration `20260324145141_phase3_webhook_idempotency` on local database.
- Revalidated backend typecheck/tests, SDK tests, and both frontend builds after webhook reliability + observability updates.

## Next Priorities

1. Apply `phase2_cart_checkout_orders`, `phase2_inventory_reservation`, and `phase2_payment_placeholder` migrations in shared dev/staging environments.
2. Apply `phase3_anonymous_shipping` and `phase3_shipment_timeline` migrations in shared dev/staging environments.
3. Apply `phase3_webhook_idempotency` migration in shared dev/staging environments.
4. Wire structured logs into centralized monitoring dashboards/alerts for drift and transition anomalies.
