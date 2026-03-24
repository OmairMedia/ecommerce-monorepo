# 08 - Payments, Shipping, Webhooks, Observability

## Payments Architecture

### Provider Abstraction

Payment provider logic is abstracted in:

- `apps/backend/src/modules/payments/provider.ts`

Current providers:

- `placeholder`
- `stripe`

Environment switch:

- `PAYMENT_PROVIDER=placeholder|stripe`

### Payment Flow

1. Checkout session exists in `started` state
2. Create payment intent via `/payments/intent`
3. Confirm payment via `/payments/confirm` (or Stripe client flow)
4. Place order only when intent status is `succeeded`

## Stripe Webhook Processing

Endpoint:

- `POST /api/v1/payments/webhooks/stripe`

Implementation details:

- uses `fastify-raw-body` to preserve exact request bytes
- verifies signature using `STRIPE_WEBHOOK_SECRET`
- parses event with Stripe SDK
- updates local `PaymentIntent` and linked `Order`

## Webhook Reliability and Idempotency

### Persistence Model

`WebhookEvent` table stores:

- provider (`stripe`)
- provider event id
- type
- status (`received`, `processed`, `ignored`, `failed`)
- attempts counter
- payload snapshot
- error message and processed timestamp

### Behavior

- duplicate already processed/ignored events are short-circuited
- failed event rows are retry-safe by reprocessing and incrementing attempts
- unmatched provider intent emits drift log and marks webhook event failed

## Shipping Implementation (Current)

### Shipping methods

- `standard`
- `anonymous`

### Anonymous shipping

- no shipping address required
- owner notification is triggered at order placement

### Shipment timeline

Events:

- `packed`
- `out_for_delivery`
- `delivered`

Admin can create/list events and update shipment status.

## Notification Path

File:

- `apps/backend/src/modules/notifications/email.ts`

Behavior:

- if `SMTP_URL` exists: send email through nodemailer
- if not: write structured log notification to avoid silent drop

## Observability Layer

Utility:

- `apps/backend/src/lib/observability.ts`

Provides:

- `logStateTransition(...)`
- `logStateDrift(...)`

Current instrumentation examples:

- checkout session create/cancel/place-order
- payment confirm and webhook sync
- admin order status changes
- shipment status/event updates

This gives a production-friendly baseline for future metrics and alerting ingestion.
