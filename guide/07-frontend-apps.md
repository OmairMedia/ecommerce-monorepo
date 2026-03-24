# 07 - Frontend Apps

## Shared Frontend Stack

- Nuxt 4
- Vue 3
- TypeScript with `<script setup>`
- API access through `@packages/api-sdk`

## apps/client-web

### Purpose

Public storefront for browsing products and placing orders.

### Current Feature Coverage

- product listing and category filtering
- product detail page
- cart page
- checkout page
  - shipping method selection (`standard`/`anonymous`)
  - payment intent flow
  - order placement

### Important Files

- `apps/client-web/app/composables/useApi.ts`
- `apps/client-web/app/composables/useCart.ts`
- `apps/client-web/app/composables/useCheckout.ts`
- `apps/client-web/app/composables/useProducts.ts`
- `apps/client-web/app/pages/index.vue`
- `apps/client-web/app/pages/p/[slug].vue`
- `apps/client-web/app/pages/cart.vue`
- `apps/client-web/app/pages/checkout.vue`

## apps/admin-panel

### Purpose

Internal operations panel with role/permission-aware workflows.

### Current Feature Coverage

- admin login
- auth middleware
- product create/list/publish
- category CRUD
- order list/detail
- order status update
- shipment status update
- shipment timeline event creation/listing

### Important Files

- `apps/admin-panel/app/composables/useAdminApi.ts`
- `apps/admin-panel/app/composables/useAdminAuth.ts`
- `apps/admin-panel/app/middleware/auth.ts`
- `apps/admin-panel/app/pages/login.vue`
- `apps/admin-panel/app/pages/products/index.vue`
- `apps/admin-panel/app/pages/categories/index.vue`
- `apps/admin-panel/app/pages/orders/index.vue`
- `apps/admin-panel/app/pages/orders/[id].vue`

## Frontend Development Rules

- keep pages thin; business logic in composables
- no direct backend fetches outside SDK/composable layer
- permission checks in admin UI are UX-level only; backend is source of truth
- keep forms and state typed against SDK contracts

## Build and Verification

```bash
corepack pnpm --filter client-web build
corepack pnpm --filter admin-panel build
```

If either build fails, fix TypeScript/contract mismatch before merging.
