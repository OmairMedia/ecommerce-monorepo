# E-Commerce Skeleton

Initial implementation for Phase 1 has started with backend auth + catalog modules.

## Current status

- Monorepo workspace (`pnpm` + `turbo`) is set up.
- Backend app is implemented in `apps/backend`.
- Prisma schema includes auth and catalog baseline entities.
- API routes available for auth and catalog (public + admin-authenticated).
- Nuxt apps are scaffolded in `apps/client-web` and `apps/admin-panel`.
- Phase 1 pages added: storefront product list/detail, admin login, admin product list/create/publish.

## Run locally

1. Start infrastructure:

   ```bash
   docker compose -f infra/docker/docker-compose.yml up -d
   ```

2. Create backend env file:

   ```bash
   cp apps/backend/.env.example apps/backend/.env
   ```

3. Install dependencies:

   ```bash
   corepack pnpm install
   ```

4. Generate Prisma client and run migrations:

   ```bash
   corepack pnpm --filter @apps/backend prisma:generate
   corepack pnpm --filter @apps/backend prisma:migrate --name init
   corepack pnpm --filter @apps/backend prisma:seed
   ```

5. Start backend dev server:

   ```bash
   corepack pnpm --filter @apps/backend dev
   ```

Backend base URL: `http://localhost:4000/api/v1`

## Start frontend apps

```bash
corepack pnpm --filter client-web dev
corepack pnpm --filter admin-panel dev
```
