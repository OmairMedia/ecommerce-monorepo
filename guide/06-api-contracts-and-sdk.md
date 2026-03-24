# 06 - API Contracts and SDK

## Contract Strategy

- Backend exposes REST endpoints under `/api/v1`
- Frontends call API through `@packages/api-sdk`
- Shared DTO typing is centralized in `packages/api-sdk/src/types.ts`

## SDK Entry Points

- Client factory: `packages/api-sdk/src/client.ts`
- Modules:
  - `auth`
  - `catalog`
  - `cart`
  - `checkout`
  - `payments`
  - `orders`

## Auth Handling in SDK

`createApiClient` supports:

- access token injection
- automatic refresh on `401`
- `onTokenUpdate` callback
- `onAuthFailure` callback

This behavior is used by admin and client composables for robust session handling.

## API Envelope

Most endpoints return:

```json
{
  "success": true,
  "data": {}
}
```

## Key SDK Methods

### Auth

- `auth.login(email, password)`
- `auth.refresh(refreshToken)`
- `auth.me()`

### Catalog

- `catalog.listProducts(params)`
- `catalog.getProductBySlug(slug)`
- `catalog.listCategories()`
- `catalog.admin*` methods for product/category management

### Cart

- `cart.createSession(cartToken?)`
- `cart.getCart(cartToken)`
- `cart.addItem(...)`
- `cart.updateItem(...)`
- `cart.removeItem(...)`

### Checkout

- `checkout.createSession(...)`
- `checkout.getSession(id)`
- `checkout.cancelSession(...)`
- `checkout.placeOrder(...)`

### Payments

- `payments.createIntent(...)`
- `payments.confirmIntent(...)`

### Orders (Admin)

- `orders.adminList()`
- `orders.adminGetById(id)`
- `orders.adminUpdateStatus(id, status)`
- `orders.adminUpdateShipmentStatus(id, shipmentStatus)`
- `orders.adminListShipmentEvents(id)`
- `orders.adminCreateShipmentEvent(...)`

## Important Typed Models

- `Cart`, `CartItem`, `CartTotals`
- `CheckoutSession`
- `PaymentIntent`
- `Order`, `OrderItem`
- `ShipmentEvent`

## Contract Evolution Rules

When changing backend payloads:

1. Update route response shape
2. Update `packages/api-sdk/src/types.ts`
3. Update SDK module method signatures if needed
4. Update app composables/components
5. Run SDK tests and frontend builds
