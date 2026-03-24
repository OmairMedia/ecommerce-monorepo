# 02 - System Architecture

## Monorepo Layout

```txt
apps/
  backend/
  client-web/
  admin-panel/
packages/
  api-sdk/
  config/
  ui-contracts/
  utils/
docs/
guide/
```

## Runtime Architecture

### Backend

- Framework: Fastify
- ORM: Prisma
- Database: PostgreSQL
- API prefix: `/api/v1`
- Route registration in `apps/backend/src/app.ts`

### Frontends

- Nuxt 4 + Vue 3 + Composition API
- Both apps consume `@packages/api-sdk`
- Frontends do auth and UX guards, backend enforces actual authorization

## Backend Modules (Current)

- `auth` - register/login/refresh/me + access resolution
- `catalog` - products/categories read + admin write
- `cart` - session/item lifecycle and totals
- `checkout` - session create/get/cancel/place-order
- `payments` - intent create/confirm + Stripe webhook handling
- `orders` - admin order status and shipment timeline APIs
- `notifications` - owner notification helper for anonymous orders
- `health` - health check endpoint

## Backend Plugin Layer

- `env` plugin validates and exposes env config
- `prisma` plugin exposes `app.prisma`
- `auth` plugin adds:
  - `app.authenticate`
  - `app.requireRole`
  - `app.requirePermission`

## Request Flow Pattern

Typical route flow:

1. Parse and validate request with Zod
2. Apply auth/permission pre-handler where needed
3. Execute module service logic (often in-route currently)
4. Persist with Prisma
5. Return standard envelope

## Response Envelope Convention

```json
{
  "success": true,
  "data": {}
}
```

Error responses are standardized through Fastify sensible helpers and validation guards.

## Important Architecture Constraints

- Business invariants are backend-side only
- Payment and shipping provider behavior is abstracted behind backend interfaces
- SDK is the frontend contract layer and should stay aligned with backend DTOs
