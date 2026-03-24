# 10 - API Reference (Detailed, Current)

All endpoints are prefixed with `/api/v1`.

## Health

### `GET /health`

- Purpose: health check
- Auth: none

## Auth

### `POST /auth/register`

- Body:
  - `email` (email)
  - `password` (min 8)
  - `firstName` (required)
  - `lastName` (required)
- Notes:
  - lowercases email
  - assigns `customer` role

### `POST /auth/login`

- Body:
  - `email`
  - `password`
- Returns:
  - `accessToken`
  - `refreshToken`
  - `user` object with primary role + permissions

### `POST /auth/refresh`

- Body:
  - `refreshToken`
- Notes:
  - verifies JWT signature
  - validates against hashed token table
  - rotates refresh token record

### `GET /auth/me`

- Auth: required (`Bearer <accessToken>`)
- Returns current user profile + roles + permissions

## Catalog

### `GET /products`

- Query:
  - `q` optional search term
  - `category` optional category slug
  - `status` optional (`draft` or `published`)

### `GET /products/:slug`

- Returns single product with variants and categories

### `GET /categories`

- Returns all categories ordered by name

### Admin category/product endpoints

- `GET /admin/categories`
- `POST /admin/categories`
- `PUT /admin/categories/:id`
- `DELETE /admin/categories/:id`
- `POST /admin/products`
- `PUT /admin/products/:id`
- `POST /admin/products/:id/publish`

Permissions used:

- `catalog.categories.write`
- `catalog.products.write`
- `catalog.products.publish`

## Cart

Cart token can be provided by body/query/header (`x-cart-token`) depending on endpoint.

### `POST /cart/session`

- Body (optional):
  - `cartToken`
- Creates or reuses cart and returns totals

### `GET /cart`

- Query:
  - `cartToken`
- Returns cart + totals

### `POST /cart/items`

- Body:
  - `cartToken` optional
  - `variantId` UUID
  - `quantity` positive int
- Validates stock availability against `stockOnHand`

### `PUT /cart/items/:id`

- Body:
  - `cartToken`
  - `quantity`
- Validates ownership and stock

### `DELETE /cart/items/:id`

- Body:
  - `cartToken`

## Checkout

### `POST /checkout/session`

- Body:
  - `cartToken`
  - `shippingMethod` (`standard` or `anonymous`, default `standard`)
  - `email`
  - `shippingAddress` (required when `standard`)
  - `billingAddress` optional
- Behavior:
  - prevents empty-cart checkout
  - reserves inventory atomically
  - stores checkout financial snapshot totals

### `GET /checkout/session/:id`

- Returns checkout session with cart and items

### `POST /checkout/session/:id/cancel`

- Body:
  - `cartToken`
- Behavior:
  - validates token/session ownership
  - releases reserved inventory
  - marks session cancelled
  - marks pending payment intents as failed

### `POST /checkout/session/:id/place-order`

- Body:
  - `cartToken`
- Behavior:
  - requires checkout `started`
  - requires non-empty cart
  - requires payment intent status `succeeded`
  - creates order/items
  - commits stock reservation/decrement
  - marks cart converted and checkout completed

## Payments

### `POST /payments/intent`

- Body:
  - `checkoutSessionId`
  - `cartToken`
- Returns existing or newly created payment intent
- For Stripe provider, may include `clientSecret`

### `POST /payments/confirm`

- Body:
  - `paymentIntentId`
  - `cartToken`
  - `testPaymentMethodId` optional

### `POST /payments/webhooks/stripe`

- Headers:
  - `stripe-signature`
- Raw body required
- Behavior:
  - signature verification
  - idempotency persistence via `WebhookEvent`
  - duplicate short-circuit
  - status sync for payment/order

## Orders (Admin)

Permission required: `orders.manage`

### `GET /admin/orders`

- Returns orders with items and shipment events

### `GET /admin/orders/:id`

- Returns one order with items and shipment events

### `PUT /admin/orders/:id/status`

- Body:
  - `status` (`pending`, `paid`, `fulfilled`, `cancelled`)

### `PUT /admin/orders/:id/shipment-status`

- Body:
  - `shipmentStatus` (`pending`, `delivered`)
- Auto-creates delivered shipment event when set to delivered

### `GET /admin/orders/:id/shipment-events`

- Returns shipment timeline in ascending order

### `POST /admin/orders/:id/shipment-events`

- Body:
  - `type` (`packed`, `out_for_delivery`, `delivered`)
  - `note` optional
- If `type=delivered`, order fulfillment is moved to fulfilled
