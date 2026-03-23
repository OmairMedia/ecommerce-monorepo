# E-Commerce Skeleton Architecture
## Nuxt 4 (Client + Admin) + Node.js + PostgreSQL

## 1. Architecture Goals

- Build a reusable, modular e-commerce skeleton for multiple future projects.
- Keep UI/design independent from business logic (headless architecture).
- Support fast iteration: modules can be enabled/disabled by config.
- Keep strict contracts between frontend and backend (typed SDK + API schema).

---

## 2. System Context

### Applications
1. `apps/client-web` (Nuxt 4): public storefront
2. `apps/admin-panel` (Nuxt 4): internal operations console
3. `apps/backend` (Node.js): API, domain logic, jobs, integrations

### Shared Packages
- `packages/ui-contracts`: DTOs, enums, shared schemas
- `packages/api-sdk`: typed API client used by both Nuxt apps
- `packages/config`: lint, tsconfig, prettier, test config
- `packages/utils`: reusable utilities

### Infrastructure
- PostgreSQL: source of truth for transactional data
- Redis: cache/session/rate limit/job coordination
- Queue (BullMQ): async jobs (emails, webhooks, retries)

---

## 3. Architectural Style

- Modular monolith backend (initial): domain modules with strict boundaries.
- Event-driven inside backend: domain events + async handlers for side effects.
- Adapter pattern for external providers (payments/shipping/tax/search).
- BFF-lite pattern on Nuxt apps via composables + SDK (no duplicated backend logic).

Why this style:
- Easier than microservices at early stage.
- Preserves separation and allows future extraction if scale requires it.

---

## 4. Domain Module Map

## Core Modules (backend)
- Identity & Access
- Catalog
- Inventory
- Pricing & Promotions
- Cart & Checkout
- Orders
- Payments
- Shipping
- Content (CMS-lite)
- Notifications
- Settings & Feature Flags
- Audit & Observability

## Ownership Rules
- Each module owns:
  - DB tables
  - service layer logic
  - API endpoints
  - emitted domain events
- Cross-module access only through:
  - public service interfaces
  - events
  - shared contracts (never direct table coupling unless explicitly allowed)

---

## 5. Backend Internal Structure

```txt
apps/backend/src/
  modules/
    auth/
      api/
      service/
      repo/
      domain/
      events/
    catalog/
    inventory/
    pricing/
    cart/
    checkout/
    orders/
    payments/
    shipping/
    content/
    notifications/
    settings/
    audit/
  common/
    http/           # error shapes, pagination, middleware
    db/             # prisma/drizzle setup
    cache/          # redis clients
    queue/          # bullmq setup
    security/       # auth guards, rate limit
    observability/  # logger, tracing, metrics
```

Layer rule:
- `api -> service -> repo/domain`
- No controller-to-controller calls across modules.
- Repositories do persistence only; business logic stays in services/domain.

---

## 6. API Contract Design

## Base Conventions
- Versioned REST: `/api/v1/*`
- JSON response envelope:

```json
{
  "success": true,
  "data": {},
  "meta": {},
  "error": null
}
```

- Errors:
  - stable error codes (`AUTH_INVALID_TOKEN`, `CHECKOUT_STOCK_UNAVAILABLE`, etc.)
  - request correlation id in headers/logs
- Pagination:
  - cursor-based for large lists
  - page-based allowed for admin grids if simpler

## Contract Source of Truth
- OpenAPI specification generated from backend
- `api-sdk` generated/maintained from OpenAPI
- Nuxt apps consume only `api-sdk` + `ui-contracts`, not raw ad-hoc fetches

---

## 7. Authentication & Authorization

## Auth Model
- Access token (short TTL) + refresh token (rotation)
- Revocable refresh sessions in DB/Redis
- Optional guest session for cart continuity

## Authorization
- RBAC for admin users (roles + permissions matrix)
- Resource/action checks in backend policies
- Frontend route guards are UX-only; backend remains enforcement point

---

## 8. Data Architecture (PostgreSQL)

## Core Design Principles
- UUID primary keys
- Standard timestamps: `created_at`, `updated_at`, optional `deleted_at`
- Soft delete where business recovery is needed (products, categories, users)
- Strict FK relationships and indexed foreign keys
- Idempotency table for payment/order critical requests

## High-Level Table Groups
- `auth_*`
- `catalog_*`
- `inventory_*`
- `pricing_*`
- `cart_*` / `checkout_*`
- `order_*`
- `payment_*`
- `shipping_*`
- `content_*`
- `system_*` (settings, feature flags, audit logs, outbox/inbox)

---

## 9. Domain Events & Async Workflows

## Event Bus (internal + queue backed)
Example events:
- `product.published`
- `stock.changed`
- `cart.checked_out`
- `order.created`
- `payment.succeeded`
- `payment.failed`
- `shipment.created`
- `shipment.delivered`

## Event Handling Rules
- Emit event after successful transaction commit
- Side effects async: notifications, analytics, external sync
- Retries with exponential backoff
- Dead-letter queue for manual inspection

---

## 10. Critical Flows

## Browse to Cart
1. Client requests products/categories
2. Catalog service returns indexed data
3. User adds variant to cart
4. Cart service validates active product + available stock

## Checkout to Order
1. Checkout session created from cart snapshot
2. Pricing + shipping + tax calculation executed
3. Payment intent/authorization created via payment adapter
4. On success, order created and stock reserved/decremented
5. Order/notification events emitted

## Payment Webhook
1. Provider calls signed webhook endpoint
2. Backend verifies signature + idempotency
3. Payment status updated
4. Order state transition executed
5. Events emitted (`payment.succeeded`, etc.)

---

## 11. Nuxt App Architecture

## `client-web`
- Route groups:
  - `/` home/content
  - `/c/[slug]` categories
  - `/p/[slug]` product detail
  - `/cart`, `/checkout`, `/account/*`
- Uses SSR/hybrid rendering for SEO pages
- Data access only through composables wrapping `api-sdk`

## `admin-panel`
- Auth-only app
- Route modules: products, inventory, orders, users, promos, settings
- Permission checks:
  - route-level guard
  - action-level checks in components
- Data grids/forms powered by typed contracts

## Shared Frontend Rules
- Composition API + `<script setup lang="ts">`
- No backend business logic in UI components
- Keep pages thin; move logic to composables/features

---

## 12. Integration Strategy (Provider Adapters)

## Payment Adapter Interface
- `createPaymentIntent()`
- `confirmPayment()`
- `refundPayment()`
- `parseWebhook()`

## Shipping Adapter Interface
- `getRates()`
- `createShipment()`
- `voidShipment()`
- `trackShipment()`

Design rule:
- Core services depend on adapter interfaces, not concrete providers.
- Provider-specific mapping stays in adapter implementations.

---

## 13. Caching & Performance

- Redis cache for:
  - product/category listing snapshots
  - settings/feature flags
  - rate-limit counters
- Cache invalidation by domain events (`product.updated`, `price.updated`)
- Read models for expensive storefront queries (optional phase 2)

---

## 14. Observability & Operations

- Structured logs (JSON) with request id/user id/store id
- Metrics:
  - API latency, error rates
  - checkout conversion funnel
  - queue success/failure
- Tracing:
  - request -> service -> DB -> external provider
- Audit logs:
  - admin changes to products, pricing, settings, order actions

---

## 15. Security Baseline

- Hash passwords with Argon2/Bcrypt
- Secure token handling and rotation
- Strict input validation at API boundaries
- Webhook signature verification
- Rate limiting on auth, cart, checkout, webhook endpoints
- Security headers and CORS policy
- Secrets managed through env manager/vault-compatible pattern

---

## 16. Testing Strategy by Layer

- Unit: domain services (pricing, promotions, order transitions)
- Integration: module + DB repository behavior
- Contract: OpenAPI schema compatibility
- E2E:
  - storefront: browse -> cart -> checkout
  - admin: catalog CRUD + stock updates + order action
- Non-functional: load tests for listing/search/checkout hotspots

---

## 17. Deployment & Environment Topology

- Environments: `local`, `dev`, `staging`, `prod`
- Backend + apps containerized
- Managed PostgreSQL + Redis in non-local environments
- Migration strategy:
  - forward-only migrations
  - backup before prod migrations
- Blue/green or rolling deploy depending on platform

---

## 18. Scalability Path

When load grows:
1. Extract search into dedicated search service
2. Extract media/asset service
3. Extract checkout/payments if needed
4. Keep contracts/events unchanged to minimize rewrite risk

---

## 19. Non-Goals (initial skeleton)

- Full multi-tenant SaaS billing
- Marketplace multi-vendor split payouts
- Advanced recommendation engine
- Fully custom CMS replacement

These can be added later via extension modules.

---

## 20. Implementation Readiness Checklist

- [ ] Monorepo and base tooling created
- [ ] Backend module scaffolds generated
- [ ] OpenAPI + SDK generation pipeline working
- [ ] DB schema + migration tooling ready
- [ ] Auth/RBAC integrated in admin + backend
- [ ] Core catalog/cart/order paths E2E tested
- [ ] Provider adapters wired with at least one implementation
- [ ] Observability and audit logging enabled
- [ ] Docs for module boundaries and extension points complete
