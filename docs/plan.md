# E-Commerce Skeleton Project Plan (Nuxt 4 + Node.js + PostgreSQL)

## 1) Goal

Build a reusable headless-first e-commerce skeleton with 3 main projects:

1. `client-web` (Nuxt 4 storefront)
2. `admin-panel` (Nuxt 4 admin app)
3. `backend` (Node.js API + PostgreSQL)

This skeleton should let you quickly launch different e-commerce products while you design the UI yourself.

---

## 2) Product Principles (for reusability)

- Headless core: business logic lives in backend, frontend consumes APIs.
- Config-driven: settings/feature flags determine behavior per project.
- Modular domains: catalog, pricing, cart, orders, users, content, etc. are isolated modules.
- Replaceable UI: frontend uses composables + API SDK so design can change freely.
- Production-ready from day one: auth, audit logs, permissions, observability, testing, CI/CD.

---

## 3) Monorepo Structure

Use a monorepo (`pnpm` + `turborepo` or `nx`) for shared code.

```txt
ecommerce-skeleton/
  apps/
    client-web/         # Nuxt 4 storefront
    admin-panel/        # Nuxt 4 admin app
    backend/            # Node.js API (Fastify/Nest) + jobs
  packages/
    api-sdk/            # shared typed client for frontend apps
    ui-contracts/       # shared TS types, DTOs, enums
    config/             # eslint, tsconfig, prettier shared presets
    design-tokens/      # optional tokens consumed by both Nuxt apps
    utils/              # shared helpers
  infra/
    docker/             # Dockerfiles, docker-compose
    db/                 # migrations, seeds, ERD docs
    ci/                 # CI workflows/scripts
  docs/
    architecture.md
    api-spec.md
    module-checklists.md
```

---

## 4) Tech Stack (recommended defaults)

### Frontend (both apps)
- Nuxt 4 + Vue 3 + TypeScript
- Pinia (minimal global state)
- VueUse
- Zod (schema validation on forms and API responses)
- i18n-ready setup
- You handle visual design; keep components modular and style-agnostic.

### Backend
- Node.js (LTS) + TypeScript
- Fastify (lean + fast) or NestJS (opinionated enterprise structure)
- Prisma (or Drizzle) for PostgreSQL access
- PostgreSQL as primary DB
- Redis for caching/session/rate-limit/cart acceleration
- BullMQ (or equivalent) for background jobs
- OpenAPI/Swagger auto docs

### Platform/DevOps
- Docker + docker-compose for local stack
- CI: lint, typecheck, unit tests, integration tests, build
- Central logging + metrics + error tracking

---

## 5) Core Domain Modules (MVP-first, extensible)

## 5.1 Identity & Access
- Users, admins, customers
- Roles/permissions (RBAC)
- JWT + refresh tokens
- Password reset, email verification
- Optional social auth

## 5.2 Catalog
- Categories (tree)
- Products (draft/published)
- Variants (size/color/etc.)
- Attributes/options
- Media gallery
- Brand/vendor support

## 5.3 Inventory
- Stock per variant
- Reservation logic (cart/checkout)
- Stock events and adjustments
- Low-stock alerts

## 5.4 Pricing & Promotions
- Base price, compare-at price
- Discount rules (coupon, percentage, fixed, free shipping)
- Time windows and usage limits
- Tax classes

## 5.5 Cart & Checkout
- Guest + authenticated carts
- Shipping/billing addresses
- Shipping method selection
- Tax/shipping calculation hooks
- Checkout session + order placement

## 5.6 Orders
- Order lifecycle: pending -> paid -> fulfilled -> delivered/cancelled/refunded
- Payment/fulfillment statuses
- Invoice and order timeline
- Returns/refunds hooks

## 5.7 Payments (adapter pattern)
- Abstract payment interface
- Start with one provider adapter (e.g., Stripe)
- Webhook processing and signature verification
- Idempotency keys

## 5.8 Shipping (adapter pattern)
- Shipping providers via plugin adapters
- Rate request abstraction
- Label/tracking hooks

## 5.9 CMS-lite / Content
- Banners, pages, home sections
- Navigation menus
- SEO metadata per page/product/category

## 5.10 Notifications
- Email templates + queue delivery
- SMS/WhatsApp hooks (optional)
- Event-based notifications

## 5.11 Admin Operations
- Dashboard KPIs
- Product/order/user management
- Promotion management
- Settings panels
- Audit log viewer

---

## 6) Database Design Plan (high-level)

Start with these table groups:

- auth: users, roles, permissions, role_permissions, user_roles, sessions, refresh_tokens
- catalog: products, product_variants, categories, product_categories, attributes, attribute_values, product_media
- inventory: stock_items, stock_movements, reservations
- pricing: price_lists, variant_prices, coupons, promotions, promotion_rules
- cart_checkout: carts, cart_items, checkout_sessions, addresses
- orders: orders, order_items, order_status_history, refunds, returns
- payments: payment_transactions, payment_events, webhook_events
- shipping: shipping_methods, shipments, tracking_events
- content: pages, banners, menus, seo_metadata
- system: settings, feature_flags, audit_logs, outbox_events

Important:
- Use UUIDs
- Soft delete where needed
- `created_at`, `updated_at`, `deleted_at` conventions
- Tenant/store isolation if multi-store is planned

---

## 7) API Architecture

- Versioned REST API (`/api/v1`) for speed and predictability
- Optional GraphQL later for complex storefront querying
- OpenAPI-first contracts
- Validation at boundary (Zod/class-validator)
- Standard error envelope and pagination
- Idempotent endpoints for payment/order operations
- Webhook endpoint group with strict signature checks

Example endpoint groups:
- `/auth/*`
- `/products/*`, `/categories/*`, `/search/*`
- `/cart/*`, `/checkout/*`
- `/orders/*`
- `/admin/*`
- `/settings/*`
- `/webhooks/*`

---

## 8) Nuxt App Architecture

## 8.1 `client-web`
- SSR/Hybrid rendering for SEO pages
- Public catalog, product pages, cart, checkout, account
- Composables for all API interactions (`useProducts`, `useCart`, etc.)
- Layout/content blocks from backend CMS module
- Design tokens from shared package

## 8.2 `admin-panel`
- Auth-protected routes only
- Feature modules: products, inventory, orders, users, promos, settings
- Table/form-heavy architecture with reusable data components
- Role-based route guards and action guards

## 8.3 Shared frontend strategy
- Shared `api-sdk` package (typed clients, request/response models)
- Shared `ui-contracts` for strict typing between frontend/backend
- Keep visual components app-specific so design remains flexible

---

## 9) Security & Compliance Baseline

- Password hashing (argon2/bcrypt)
- JWT rotation + refresh token revocation
- Rate limiting and brute force protection
- CSRF strategy for cookie flows
- Input validation and output sanitization
- SQL injection/XSS hardening
- Secret management via env + vault-compatible pattern
- Audit logs for sensitive admin actions

---

## 10) Testing Strategy

- Unit tests: services, utilities, pricing logic, promotion engine
- Integration tests: DB-backed module tests
- API contract tests: endpoint schemas
- E2E tests:
  - client-web critical journeys (browse -> cart -> checkout)
  - admin critical journeys (create product -> stock update -> order workflow)
- Performance checks: product listing/search/cart hotspots

---

## 11) CI/CD & Environments

Environments:
- local
- dev
- staging
- production

Pipeline stages:
1. install + cache
2. lint + typecheck
3. unit/integration tests
4. build all apps
5. migration check
6. deploy (staging/prod)
7. post-deploy smoke tests

---

## 12) Implementation Roadmap (practical sequence)

## Phase 0 - Foundation (Week 1)
- Monorepo setup
- Shared TS/config packages
- Dockerized PostgreSQL + Redis
- Backend skeleton + Nuxt app skeletons
- CI baseline

## Phase 1 - Auth + Core Catalog (Weeks 2-3)
- Auth module with RBAC
- Product/category/variant modules
- Admin CRUD for catalog
- Storefront product listing/details (unstyled but functional)

## Phase 2 - Cart + Checkout + Orders (Weeks 4-5)
- Cart module (guest + user)
- Checkout session flow
- Order creation and order state machine
- Admin order management base

## Phase 3 - Payments + Shipping + Notifications (Weeks 6-7)
- Payment adapter + webhook handling
- Shipping method and shipment lifecycle
- Email event notifications
- Failure/retry flows

## Phase 4 - Promotions + CMS + SEO (Week 8)
- Discount engine
- Banner/pages/menu management
- SEO metadata, sitemap basics
- Feature flags and settings UI

## Phase 5 - Hardening + Reusability (Weeks 9-10)
- Audit logs
- Observability dashboard
- Seed templates (fashion/electronics/grocery examples)
- Developer docs + module checklists + starter scripts

---

## 13) Reusability Features (what makes it a true skeleton)

- Plugin interfaces for payment/shipping/tax/search providers
- Feature flags to enable/disable modules per project
- Seed generators for sample data and demo stores
- Boilerplate modules (`npx generate module <name>`)
- Design-token bridge for quick rebranding
- Per-store config and environment profiles

---

## 14) Definition of Done

Skeleton is complete when:

- All 3 projects run locally from one command
- Core e-commerce flows work end-to-end
- Modules are decoupled and documented
- One new storefront can be launched by config + minimal code changes
- CI/CD, tests, migrations, and observability are in place
- You can redesign UI without backend/business logic rewrites

---

## 15) Suggested First Deliverables

1. Monorepo + infra bootstrap
2. Auth + RBAC + user module
3. Catalog + admin CRUD
4. Client listing/detail/cart flow
5. Checkout + order placement
6. Payment adapter and webhooks
7. Documentation and reusable templates
