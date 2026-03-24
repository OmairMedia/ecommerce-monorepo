# 04 - Backend Deep Dive

## Core Entry Points

- App composition: `apps/backend/src/app.ts`
- Server bootstrap: `apps/backend/src/index.ts`
- Plugins:
  - `apps/backend/src/plugins/env.ts`
  - `apps/backend/src/plugins/prisma.ts`
  - `apps/backend/src/plugins/auth.ts`

## Security and Access

### Auth

- Access token via Fastify JWT
- Refresh token via signed JWT + persisted hash in `RefreshToken`
- Rotation on `/auth/refresh` revokes old refresh token record and creates new one

### Authorization

- Admin permissions are enforced with `app.requirePermission([...])`
- Permission set is resolved from role/permission join tables

## Route Inventory (High Value)

### Health

- `GET /api/v1/health`

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/me`

### Catalog

- Public:
  - `GET /api/v1/products`
  - `GET /api/v1/products/:slug`
  - `GET /api/v1/categories`
- Admin:
  - `GET /api/v1/admin/categories`
  - `POST /api/v1/admin/categories`
  - `PUT /api/v1/admin/categories/:id`
  - `DELETE /api/v1/admin/categories/:id`
  - `POST /api/v1/admin/products`
  - `PUT /api/v1/admin/products/:id`
  - `POST /api/v1/admin/products/:id/publish`

### Cart

- `POST /api/v1/cart/session`
- `GET /api/v1/cart`
- `POST /api/v1/cart/items`
- `PUT /api/v1/cart/items/:id`
- `DELETE /api/v1/cart/items/:id`

### Checkout

- `POST /api/v1/checkout/session`
- `GET /api/v1/checkout/session/:id`
- `POST /api/v1/checkout/session/:id/cancel`
- `POST /api/v1/checkout/session/:id/place-order`

### Payments

- `POST /api/v1/payments/intent`
- `POST /api/v1/payments/confirm`
- `POST /api/v1/payments/webhooks/stripe`

### Orders (Admin)

- `GET /api/v1/admin/orders`
- `GET /api/v1/admin/orders/:id`
- `PUT /api/v1/admin/orders/:id/status`
- `PUT /api/v1/admin/orders/:id/shipment-status`
- `GET /api/v1/admin/orders/:id/shipment-events`
- `POST /api/v1/admin/orders/:id/shipment-events`

## Checkout and Order State Rules

- Checkout session starts as `started`
- Inventory is reserved when checkout session is created
- Payment must be `succeeded` before place-order
- On place-order:
  - order created
  - inventory reservation committed to stock decrement
  - checkout session marked `completed`
  - cart marked `converted`
- On cancel checkout:
  - reserved stock is released
  - checkout marked `cancelled`
  - pending payment intents marked `failed`

## Anonymous Shipping Behavior

- `shippingMethod` can be `standard` or `anonymous`
- For `standard`, shipping address is required
- For `anonymous`, shipping address can be omitted
- Anonymous order triggers owner notification logic:
  - sends SMTP email if configured
  - otherwise logs a structured notification payload

## Shipment Timeline Behavior

- Shipment events are appended to `ShipmentEvent`
- Event types:
  - `packed`
  - `out_for_delivery`
  - `delivered`
- Adding `delivered` updates order fulfillment to fulfilled

## Observability Hooks

- Utility: `apps/backend/src/lib/observability.ts`
- Logs state transitions and drift events in structured JSON
- Domains currently instrumented:
  - checkout
  - payment
  - order
  - shipment
