# Phase 2 Kickoff

## Objective

Move from catalog-first foundations to transaction flows by delivering cart, checkout, and order creation baseline.

## Scope

### Backend
- Add cart domain entities and APIs (guest + authenticated carts).
- Add checkout session APIs with address and totals snapshot support.
- Add order creation endpoint from checkout session.
- Add order status lifecycle baseline (`pending`, `paid`, `fulfilled`, `cancelled`).

### Frontend
- Client web cart page wired to cart APIs.
- Checkout shell (address and review step) wired to checkout session API.
- Admin order list and basic order detail route.

### Contracts and Testing
- Update shared SDK modules for cart/checkout/orders.
- Add automated tests for cart merge behavior and order creation happy path.
- Add RBAC tests for order management endpoints.

## Deliverables

1. Cart API + client cart shell
2. Checkout session API + client checkout shell
3. Order creation API + admin order listing
4. Updated docs and acceptance criteria for Phase 2 completion

## Finalized Sprint Scope

### Sprint A (Cart + Checkout Foundation)
- Backend cart APIs: session, get cart, add/update/remove items.
- Backend checkout session API with address and totals snapshot.
- Client cart page with quantity updates and summary.
- Client checkout page with shipping details and place-order trigger.

### Sprint B (Orders + Admin Visibility)
- Backend order creation from checkout session.
- Backend admin order listing, detail, and status updates.
- Admin order list/detail pages.
- Shared SDK modules for cart/checkout/orders across apps.

### Sprint C (Quality Gate)
- Unit tests for cart totals/merge logic.
- Unit tests for order item construction and order-number generation.
- Build validation across backend and both Nuxt apps.

## Acceptance Criteria

- A user can add items to cart and view cart totals.
- A checkout session can be created and converted into an order.
- Created orders are visible in admin order listing.
- Critical cart/checkout/order tests pass in CI.

### Detailed Acceptance Checklist

- [x] Guest cart token flow works for cart CRUD.
- [x] Checkout stores address and totals snapshot.
- [x] Placing order converts checkout session and updates cart status.
- [x] Admin can list and inspect orders.
- [x] Admin can update order status (`paid`, `fulfilled`, `cancelled`).
- [x] SDK exposes typed modules for cart/checkout/orders.
- [x] Unit tests cover cart merge/totals and order creation helpers.

## Risks

- Inventory reservation complexity may impact checkout reliability.
- Tax/shipping calculations are placeholders until adapter layer matures.
- Guest cart merge edge cases require careful testing.

## Out of Scope (for this phase)

- Payment gateway integration
- Shipping carrier integration
- Returns/refunds processing
