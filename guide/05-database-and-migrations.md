# 05 - Database and Migrations

## Database Technology

- PostgreSQL
- Prisma ORM
- UUID primary keys

## Prisma Files

- Schema: `apps/backend/prisma/schema.prisma`
- Migrations: `apps/backend/prisma/migrations/`
- Seed script: `apps/backend/prisma/seed.ts`

## Main Data Models

### Identity

- `User`
- `Role`
- `Permission`
- `UserRole`
- `RolePermission`
- `RefreshToken`

### Commerce Core

- `Product`
- `ProductVariant`
- `Category`
- `ProductCategory`
- `Cart`
- `CartItem`
- `CheckoutSession`
- `Order`
- `OrderItem`

### Payments and Shipping

- `PaymentIntent`
- `ShipmentEvent`
- `WebhookEvent`

## Key Enums

- `ProductStatus`: `draft`, `published`
- `CartStatus`: `active`, `converted`, `abandoned`
- `CheckoutStatus`: `started`, `completed`, `cancelled`
- `OrderStatus`: `pending`, `paid`, `fulfilled`, `cancelled`
- `OrderPaymentStatus`: `unpaid`, `paid`, `failed`
- `FulfillmentStatus`: `unfulfilled`, `fulfilled`
- `PaymentIntentStatus`: `requires_payment_method`, `processing`, `succeeded`, `failed`
- `ShippingMethod`: `standard`, `anonymous`
- `ShipmentEventType`: `packed`, `out_for_delivery`, `delivered`
- `WebhookEventStatus`: `received`, `processed`, `ignored`, `failed`

## Migration History (Current Important Ones)

- `20260324045710_phase2_cart_checkout_orders`
- `20260324055224_phase2_inventory_reservation`
- `20260324110000_phase2_payment_placeholder`
- `20260324142736_phase3_anonymous_shipping`
- `20260324144052_phase3_shipment_timeline`
- `20260324145141_phase3_webhook_idempotency`

## Migration Workflow

### Create and apply during development

```bash
corepack pnpm --filter @apps/backend exec prisma migrate dev --name <migration_name>
```

### Regenerate Prisma client if needed

```bash
corepack pnpm --filter @apps/backend prisma:generate
```

### Seed local data

```bash
corepack pnpm --filter @apps/backend prisma:seed
```

## Safe Change Rules

- Do not edit old migrations that are already applied/shared
- Add forward-only migrations
- Make schema + migration + tests consistent in one change set
- Validate with backend typecheck/tests after migration
