# 03 - Local Development Setup

## Prerequisites

- Node.js LTS
- Corepack enabled (`corepack enable`)
- pnpm `10.5.2` (via Corepack)
- PostgreSQL running locally

Optional but recommended:

- Redis (for future modules)
- Mail sandbox SMTP for notification testing

## Install Dependencies

From repository root:

```bash
corepack pnpm install
```

## Environment Files

Primary backend env example is `apps/backend/.env.example`.

Current critical backend variables:

- `NODE_ENV`
- `PORT`
- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_TTL`
- `JWT_REFRESH_TTL`
- `CORS_ORIGINS`
- `PAYMENT_PROVIDER` (`placeholder` or `stripe`)
- `STRIPE_SECRET_KEY` (required when provider = stripe)
- `STRIPE_WEBHOOK_SECRET` (required for stripe webhook verification)
- `OWNER_NOTIFICATION_EMAIL`
- `SMTP_URL` (optional; fallback is structured log notification)
- `SMTP_FROM_EMAIL`

Create `apps/backend/.env` before running backend.

## Database Bootstrapping

From repo root:

```bash
corepack pnpm --filter @apps/backend prisma:migrate
corepack pnpm --filter @apps/backend prisma:seed
```

If you need Prisma client regeneration:

```bash
corepack pnpm --filter @apps/backend prisma:generate
```

## Run Apps

### Run all apps in parallel

```bash
corepack pnpm dev
```

### Run single packages

- Backend: `corepack pnpm --filter @apps/backend dev`
- Client: `corepack pnpm --filter client-web dev`
- Admin: `corepack pnpm --filter admin-panel dev`

## Quality Checks

### Backend

```bash
corepack pnpm --filter @apps/backend typecheck
corepack pnpm --filter @apps/backend test
```

### SDK

```bash
corepack pnpm --filter @packages/api-sdk test
```

### Frontend builds

```bash
corepack pnpm --filter client-web build
corepack pnpm --filter admin-panel build
```

## Important Note About Root Turbo Test

There is a known environment issue with root `turbo run test` in this workspace in some sessions.
Use package-level commands above as the reliable path.
