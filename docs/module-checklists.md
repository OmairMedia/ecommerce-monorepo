# Module Checklists
## E-Commerce Skeleton (Nuxt 4 + Node.js + PostgreSQL)

Use this file as the implementation tracker for each backend/frontend module.
Each module has: scope, entities, APIs, events, frontend touchpoints, tests, and definition of done.

---

## 0. Global Standards (applies to all modules)

- [ ] TypeScript strict mode enabled
- [ ] OpenAPI schemas defined for all public endpoints
- [ ] Request validation and normalized error codes implemented
- [ ] Role checks enforced in backend (not only frontend guards)
- [ ] Audit logging for sensitive write operations
- [ ] Unit + integration tests for each module
- [ ] Observability hooks (logs/metrics/traces) for critical flows
- [ ] Feature flag support where module can be optional

---

## 1. Identity & Access

## Scope
Authentication, sessions, RBAC, user profiles.

## Core Entities
- [ ] `users`
- [ ] `roles`
- [ ] `permissions`
- [ ] `user_roles`
- [ ] `role_permissions`
- [ ] `refresh_tokens`
- [ ] `sessions`
- [ ] `password_reset_tokens`
- [ ] `email_verification_tokens`

## API Endpoints
- [ ] `POST /api/v1/auth/register`
- [ ] `POST /api/v1/auth/login`
- [ ] `POST /api/v1/auth/refresh`
- [ ] `POST /api/v1/auth/logout`
- [ ] `POST /api/v1/auth/forgot-password`
- [ ] `POST /api/v1/auth/reset-password`
- [ ] `GET /api/v1/auth/me`
- [ ] `GET /api/v1/admin/roles`
- [ ] `PUT /api/v1/admin/users/:id/roles`

## Domain Events
- [ ] `user.registered`
- [ ] `user.logged_in`
- [ ] `user.password_reset_requested`
- [ ] `user.role_changed`

## Frontend Touchpoints
- [ ] Client: login/register/account pages
- [ ] Admin: user management + role assignment
- [ ] Route guards and permission-based UI actions

## Tests
- [ ] Token rotation/revocation tests
- [ ] RBAC policy tests
- [ ] Auth rate-limit tests

## Definition of Done
- [ ] Secure auth flow with refresh token rotation
- [ ] RBAC enforced server-side across admin endpoints

---

## 2. Catalog

## Scope
Products, variants, categories, attributes, media, publish state.

## Core Entities
- [ ] `products`
- [ ] `product_variants`
- [ ] `categories`
- [ ] `product_categories`
- [ ] `attributes`
- [ ] `attribute_values`
- [ ] `product_media`
- [ ] `brands` (optional)

## API Endpoints
- [ ] `GET /api/v1/products`
- [ ] `GET /api/v1/products/:id-or-slug`
- [ ] `GET /api/v1/categories`
- [ ] `GET /api/v1/categories/:slug/products`
- [ ] `POST /api/v1/admin/products`
- [ ] `PUT /api/v1/admin/products/:id`
- [ ] `POST /api/v1/admin/products/:id/publish`
- [ ] `POST /api/v1/admin/products/:id/unpublish`
- [ ] `POST /api/v1/admin/products/:id/media`

## Domain Events
- [ ] `product.created`
- [ ] `product.updated`
- [ ] `product.published`
- [ ] `product.unpublished`
- [ ] `variant.updated`

## Frontend Touchpoints
- [ ] Client: category listing + product detail
- [ ] Admin: catalog CRUD screens
- [ ] Search/filter composables

## Tests
- [ ] Slug uniqueness tests
- [ ] Variant option combination constraints tests
- [ ] Published vs draft visibility tests

## Definition of Done
- [ ] End-to-end product lifecycle: draft -> publish -> storefront visible

---

## 3. Inventory

## Scope
Stock tracking, reservations, adjustments, availability checks.

## Core Entities
- [ ] `stock_items`
- [ ] `stock_movements`
- [ ] `stock_reservations`
- [ ] `warehouses` (optional for v1)

## API Endpoints
- [ ] `GET /api/v1/admin/inventory/variants/:id`
- [ ] `POST /api/v1/admin/inventory/adjust`
- [ ] `POST /api/v1/inventory/reserve` (internal or protected)
- [ ] `POST /api/v1/inventory/release` (internal or protected)

## Domain Events
- [ ] `stock.adjusted`
- [ ] `stock.reserved`
- [ ] `stock.released`
- [ ] `stock.low`

## Frontend Touchpoints
- [ ] Admin: stock adjustment UI
- [ ] Client: availability badge on PDP/cart

## Tests
- [ ] Concurrency tests for stock reservations
- [ ] Negative stock prevention tests
- [ ] Reservation expiry tests

## Definition of Done
- [ ] No overselling under concurrent checkout attempts

---

## 4. Pricing & Promotions

## Scope
Base prices, compare-at prices, coupon/promotions engine, rule evaluation.

## Core Entities
- [ ] `price_lists`
- [ ] `variant_prices`
- [ ] `coupons`
- [ ] `promotions`
- [ ] `promotion_rules`
- [ ] `promotion_redemptions`

## API Endpoints
- [ ] `GET /api/v1/products/:id/prices`
- [ ] `POST /api/v1/cart/apply-coupon`
- [ ] `DELETE /api/v1/cart/coupon`
- [ ] `POST /api/v1/admin/promotions`
- [ ] `PUT /api/v1/admin/promotions/:id`
- [ ] `POST /api/v1/admin/coupons`

## Domain Events
- [ ] `promotion.created`
- [ ] `coupon.applied`
- [ ] `coupon.redeemed`

## Frontend Touchpoints
- [ ] Client: cart coupon input + discount display
- [ ] Admin: promotions/coupons management

## Tests
- [ ] Rule engine deterministic tests
- [ ] Usage limit and expiry tests
- [ ] Stacking/conflict behavior tests

## Definition of Done
- [ ] Discount totals are deterministic and auditable

---

## 5. Cart

## Scope
Guest/authenticated cart management and merge behavior.

## Core Entities
- [ ] `carts`
- [ ] `cart_items`
- [ ] `cart_coupons` (if normalized)

## API Endpoints
- [ ] `GET /api/v1/cart`
- [ ] `POST /api/v1/cart/items`
- [ ] `PUT /api/v1/cart/items/:itemId`
- [ ] `DELETE /api/v1/cart/items/:itemId`
- [ ] `POST /api/v1/cart/merge`

## Domain Events
- [ ] `cart.item_added`
- [ ] `cart.item_updated`
- [ ] `cart.item_removed`
- [ ] `cart.merged`

## Frontend Touchpoints
- [ ] Client: mini cart + cart page
- [ ] Persistent cart across sessions/login

## Tests
- [ ] Guest-to-user cart merge tests
- [ ] Stock/price recalculation tests on update

## Definition of Done
- [ ] Cart state is consistent across guest/auth transitions

---

## 6. Checkout

## Scope
Checkout session, address capture, shipping selection, totals finalization.

## Core Entities
- [ ] `checkout_sessions`
- [ ] `addresses`
- [ ] `checkout_totals_snapshots`

## API Endpoints
- [ ] `POST /api/v1/checkout/session`
- [ ] `PUT /api/v1/checkout/session/:id/address`
- [ ] `PUT /api/v1/checkout/session/:id/shipping-method`
- [ ] `GET /api/v1/checkout/session/:id/totals`
- [ ] `POST /api/v1/checkout/session/:id/place-order`

## Domain Events
- [ ] `checkout.started`
- [ ] `checkout.address_set`
- [ ] `checkout.shipping_selected`
- [ ] `checkout.completed`

## Frontend Touchpoints
- [ ] Client: multi-step checkout flow
- [ ] Validation and retry UX states

## Tests
- [ ] Recompute totals on critical input changes
- [ ] Invalid shipping/payment combination tests

## Definition of Done
- [ ] Checkout reliably creates orders from valid cart snapshots

---

## 7. Orders

## Scope
Order creation and lifecycle transitions.

## Core Entities
- [ ] `orders`
- [ ] `order_items`
- [ ] `order_status_history`
- [ ] `order_notes` (optional)
- [ ] `refunds`
- [ ] `returns`

## API Endpoints
- [ ] `GET /api/v1/orders/me`
- [ ] `GET /api/v1/orders/:id`
- [ ] `GET /api/v1/admin/orders`
- [ ] `PUT /api/v1/admin/orders/:id/status`
- [ ] `POST /api/v1/admin/orders/:id/refund`

## Domain Events
- [ ] `order.created`
- [ ] `order.paid`
- [ ] `order.fulfilled`
- [ ] `order.cancelled`
- [ ] `order.refunded`

## Frontend Touchpoints
- [ ] Client: order history/detail
- [ ] Admin: order list/detail/actions

## Tests
- [ ] State machine transition tests
- [ ] Idempotent order creation tests

## Definition of Done
- [ ] Orders have validated state transitions and timeline history

---

## 8. Payments (Adapter-based)

## Scope
Provider abstraction, payment intent flow, webhook processing, refunds.

## Core Entities
- [ ] `payment_transactions`
- [ ] `payment_events`
- [ ] `webhook_events`
- [ ] `idempotency_keys`

## API Endpoints
- [ ] `POST /api/v1/payments/intent`
- [ ] `POST /api/v1/payments/confirm`
- [ ] `POST /api/v1/webhooks/payments/:provider`
- [ ] `POST /api/v1/admin/payments/:id/refund`

## Domain Events
- [ ] `payment.intent_created`
- [ ] `payment.succeeded`
- [ ] `payment.failed`
- [ ] `payment.refunded`

## Frontend Touchpoints
- [ ] Client: payment step + failure recovery
- [ ] Admin: payment status and refunds

## Tests
- [ ] Webhook signature validation tests
- [ ] Idempotency tests for repeated events
- [ ] Refund path tests

## Definition of Done
- [ ] Payment success/failure reliably reconciles order state

---

## 9. Shipping (Adapter-based)

## Scope
Shipping rates, shipment creation, tracking sync.

## Core Entities
- [ ] `shipping_methods`
- [ ] `shipments`
- [ ] `tracking_events`

## API Endpoints
- [ ] `GET /api/v1/shipping/rates`
- [ ] `POST /api/v1/admin/shipments`
- [ ] `PUT /api/v1/admin/shipments/:id/mark-shipped`
- [ ] `GET /api/v1/orders/:id/tracking`

## Domain Events
- [ ] `shipment.created`
- [ ] `shipment.dispatched`
- [ ] `shipment.delivered`

## Frontend Touchpoints
- [ ] Client: checkout shipping method selection + tracking page
- [ ] Admin: shipment operations

## Tests
- [ ] Rate selection validation tests
- [ ] Tracking update ingestion tests

## Definition of Done
- [ ] Shipment lifecycle is visible to both admin and customer

---

## 10. Content (CMS-lite)

## Scope
Editable pages, banners, menus, SEO metadata.

## Core Entities
- [ ] `pages`
- [ ] `banners`
- [ ] `menus`
- [ ] `seo_metadata`

## API Endpoints
- [ ] `GET /api/v1/content/pages/:slug`
- [ ] `GET /api/v1/content/home`
- [ ] `POST /api/v1/admin/content/pages`
- [ ] `PUT /api/v1/admin/content/pages/:id`
- [ ] `POST /api/v1/admin/content/banners`

## Domain Events
- [ ] `content.page_published`
- [ ] `content.banner_updated`

## Frontend Touchpoints
- [ ] Client: home/landing sections and static pages
- [ ] Admin: simple content management views

## Tests
- [ ] Draft/publish visibility tests
- [ ] SEO field validation tests

## Definition of Done
- [ ] Non-developers can update key storefront content safely

---

## 11. Notifications

## Scope
Transactional email/SMS orchestration via async jobs.

## Core Entities
- [ ] `notification_templates`
- [ ] `notification_messages`
- [ ] `notification_deliveries`

## API Endpoints
- [ ] Internal service endpoints only (or admin template CRUD)
- [ ] `GET /api/v1/admin/notifications/logs` (optional)

## Domain Events (consumed)
- [ ] `user.registered`
- [ ] `order.created`
- [ ] `payment.succeeded`
- [ ] `shipment.dispatched`

## Frontend Touchpoints
- [ ] Admin: template and delivery logs (optional v1)

## Tests
- [ ] Queue retry + dead-letter tests
- [ ] Template rendering tests

## Definition of Done
- [ ] Core transactional notifications are sent asynchronously and tracked

---

## 12. Settings & Feature Flags

## Scope
Project-level toggles and runtime configuration.

## Core Entities
- [ ] `settings`
- [ ] `feature_flags`

## API Endpoints
- [ ] `GET /api/v1/settings/public`
- [ ] `GET /api/v1/admin/settings`
- [ ] `PUT /api/v1/admin/settings`
- [ ] `GET /api/v1/admin/feature-flags`
- [ ] `PUT /api/v1/admin/feature-flags/:key`

## Domain Events
- [ ] `settings.updated`
- [ ] `feature_flag.changed`

## Frontend Touchpoints
- [ ] Client/Admin: runtime behavior toggles via composables

## Tests
- [ ] Flag evaluation tests
- [ ] Cache invalidation tests on setting changes

## Definition of Done
- [ ] Modules/features can be enabled/disabled without code edits

---

## 13. Audit & Observability

## Scope
Audit trails, logging, metrics, tracing basics.

## Core Entities
- [ ] `audit_logs`

## API Endpoints
- [ ] `GET /api/v1/admin/audit-logs`

## Events
- [ ] `admin.action_logged`
- [ ] `security.event_detected` (optional)

## Frontend Touchpoints
- [ ] Admin: audit viewer/search

## Tests
- [ ] Sensitive action logging coverage tests
- [ ] Request correlation id propagation tests

## Definition of Done
- [ ] Admin-sensitive actions are searchable and attributable

---

## 14. Frontend Workstream Checklists

## Client Web (Nuxt 4)
- [ ] App shell, layouts, route structure
- [ ] Product listing/detail pages wired to SDK
- [ ] Cart + checkout flow wired to backend
- [ ] Account auth/orders pages
- [ ] SEO essentials (meta, sitemap integration point)
- [ ] Error/loading/empty states standardized

## Admin Panel (Nuxt 4)
- [ ] Secure auth + route guard
- [ ] Products/categories CRUD modules
- [ ] Inventory adjustments module
- [ ] Orders management module
- [ ] Promotions/settings module
- [ ] Role-based UI action guards

---

## 15. Cross-Cutting Release Gates (MVP)

- [ ] All critical APIs documented in OpenAPI
- [ ] All critical flows pass E2E:
  - [ ] browse -> cart -> checkout -> paid order
  - [ ] admin create product -> publish -> visible in storefront
  - [ ] admin stock update affects availability
- [ ] Payment webhook idempotency verified
- [ ] Migration + seed scripts validated on fresh DB
- [ ] CI pipeline green for all apps/packages
- [ ] Basic observability dashboards available

---

## 16. Post-MVP Extension Backlog

- [ ] Multi-store support
- [ ] Multi-currency and localization
- [ ] Advanced search provider
- [ ] Recommendation/personalization
- [ ] Marketplace vendor model
