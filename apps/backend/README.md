# Backend (Phase 1)

This backend implements the first functional slice of Phase 1:

- Auth module: register, login, refresh, me
- Catalog module: categories, products, admin create/update/publish
- Prisma schema for auth + catalog core

## Quick Start

1. Copy `.env.example` to `.env`
2. Install dependencies from repo root: `pnpm install`
3. Generate Prisma client: `pnpm --filter @apps/backend prisma:generate`
4. Run migrations: `pnpm --filter @apps/backend prisma:migrate`
5. Seed DB: `pnpm --filter @apps/backend prisma:seed`
6. Start server: `pnpm --filter @apps/backend dev`

The API runs on `http://localhost:4000` by default.

## Seeded admin credentials (local only)

- Email: `admin@local.test`
- Password: `password123`
