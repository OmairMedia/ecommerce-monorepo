# API Spec Outline (v1)

Base URL: `/api/v1`
Auth: Bearer JWT (admin/customer), refresh token flow
Format: JSON

## 1) Response Conventions

## Success
```json
{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "uuid"
  },
  "error": null
}
```

## Error
```json
{
  "success": false,
  "data": null,
  "meta": {
    "requestId": "uuid"
  },
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Readable error",
    "details": []
  }
}
```

---

## 2) Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/me`

### DTOs
- `RegisterRequest`: email, password, firstName, lastName
- `LoginRequest`: email, password
- `AuthTokens`: accessToken, refreshToken, expiresIn
- `MeResponse`: user + roles + permissions

---

## 3) Catalog

- `GET /products` (filters: q, category, minPrice, maxPrice, inStock, sort, cursor)
- `GET /products/:slug`
- `GET /categories`
- `GET /categories/:slug/products`

### Admin
- `POST /admin/products`
- `PUT /admin/products/:id`
- `POST /admin/products/:id/publish`
- `POST /admin/products/:id/unpublish`
- `POST /admin/products/:id/media`

### DTOs
- `ProductListItem`
- `ProductDetail`
- `ProductVariant`
- `CategoryTreeNode`
- `CreateProductRequest`, `UpdateProductRequest`

---

## 4) Inventory

- `GET /admin/inventory/variants/:variantId`
- `POST /admin/inventory/adjust`
- `POST /inventory/reserve` (internal/protected)
- `POST /inventory/release` (internal/protected)

### DTOs
- `StockSnapshot`
- `StockAdjustmentRequest`
- `ReservationRequest`

---

## 5) Pricing & Promotions

- `POST /cart/apply-coupon`
- `DELETE /cart/coupon`
- `POST /admin/promotions`
- `PUT /admin/promotions/:id`
- `POST /admin/coupons`

### DTOs
- `PromotionRule`
- `CouponApplyRequest`
- `CartPricingBreakdown` (subtotal, discount, tax, shipping, total)

---

## 6) Cart

- `GET /cart`
- `POST /cart/items`
- `PUT /cart/items/:itemId`
- `DELETE /cart/items/:itemId`
- `POST /cart/merge`

### DTOs
- `Cart`
- `CartItem`
- `AddCartItemRequest`
- `UpdateCartItemRequest`

---

## 7) Checkout

- `POST /checkout/session`
- `PUT /checkout/session/:id/address`
- `PUT /checkout/session/:id/shipping-method`
- `GET /checkout/session/:id/totals`
- `POST /checkout/session/:id/place-order`

### DTOs
- `CheckoutSession`
- `AddressInput`
- `CheckoutTotals`
- `PlaceOrderResponse` (orderId, paymentStatus)

---

## 8) Orders

- `GET /orders/me`
- `GET /orders/:id`
- `GET /admin/orders`
- `PUT /admin/orders/:id/status`
- `POST /admin/orders/:id/refund`

### DTOs
- `OrderSummary`
- `OrderDetail`
- `OrderStatusUpdateRequest`
- `RefundRequest`

---

## 9) Payments

- `POST /payments/intent`
- `POST /payments/confirm`
- `POST /webhooks/payments/:provider`
- `POST /admin/payments/:id/refund`

### DTOs
- `CreatePaymentIntentRequest`
- `PaymentIntentResponse`
- `WebhookAckResponse`

---

## 10) Shipping

- `GET /shipping/rates`
- `POST /admin/shipments`
- `PUT /admin/shipments/:id/mark-shipped`
- `GET /orders/:id/tracking`

### DTOs
- `ShippingRate`
- `CreateShipmentRequest`
- `TrackingEvent`

---

## 11) Content (CMS-lite)

- `GET /content/home`
- `GET /content/pages/:slug`
- `POST /admin/content/pages`
- `PUT /admin/content/pages/:id`
- `POST /admin/content/banners`

### DTOs
- `HomeContentResponse`
- `PageResponse`
- `Banner`

---

## 12) Settings & Flags

- `GET /settings/public`
- `GET /admin/settings`
- `PUT /admin/settings`
- `GET /admin/feature-flags`
- `PUT /admin/feature-flags/:key`

### DTOs
- `PublicSettings`
- `AdminSettings`
- `FeatureFlag`

---

## 13) Admin Utilities

- `GET /admin/audit-logs`
- `GET /admin/health/modules` (optional internal)

### DTOs
- `AuditLogEntry`

---

## 14) Pagination / Sorting / Filtering

- Cursor pagination default:
  - `?limit=20&cursor=...`
  - response meta: `nextCursor`, `hasMore`
- Sorting:
  - `?sort=createdAt:desc`
- Filtering:
  - simple query params, strict whitelist per endpoint

---

## 15) Error Code Baseline

- `AUTH_INVALID_CREDENTIALS`
- `AUTH_INVALID_TOKEN`
- `AUTH_FORBIDDEN`
- `VALIDATION_ERROR`
- `PRODUCT_NOT_FOUND`
- `STOCK_UNAVAILABLE`
- `CART_EMPTY`
- `CHECKOUT_INVALID_STATE`
- `PAYMENT_FAILED`
- `WEBHOOK_SIGNATURE_INVALID`
- `ORDER_INVALID_TRANSITION`
- `RATE_LIMITED`
- `INTERNAL_ERROR`
