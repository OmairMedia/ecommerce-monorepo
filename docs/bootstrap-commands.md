# Bootstrap Commands
## Monorepo + Apps + Packages Setup

Package manager: `pnpm`
Build orchestration: `turbo`

> These commands are intentionally framework/tooling neutral where possible.
> You can adapt backend scaffold to Fastify or NestJS.

---

## 1) Initialize workspace

```bash
mkdir ecommerce-skeleton
cd ecommerce-skeleton
pnpm init
pnpm add -D turbo typescript eslint prettier
```

Create root `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
  - "infra/*"
```

Create root scripts in `package.json`:

```json
{
  "scripts": {
    "dev": "turbo run dev --parallel",
    "build": "turbo run build",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "test": "turbo run test"
  }
}
```

---

## 2) Create app/package structure

```bash
mkdir -p apps/client-web apps/admin-panel apps/backend
mkdir -p packages/api-sdk packages/ui-contracts packages/config packages/utils
mkdir -p infra/docker infra/db infra/ci
mkdir -p docs
```

---

## 3) Scaffold Nuxt apps

```bash
pnpm dlx nuxi@latest init apps/client-web
pnpm dlx nuxi@latest init apps/admin-panel
```

Install dependencies in each app:

```bash
pnpm --dir apps/client-web install
pnpm --dir apps/admin-panel install
```

Recommended frontend deps:

```bash
pnpm --dir apps/client-web add pinia @vueuse/core zod
pnpm --dir apps/admin-panel add pinia @vueuse/core zod
```

---

## 4) Scaffold backend (Fastify example)

```bash
mkdir -p apps/backend/src
pnpm --dir apps/backend init
pnpm --dir apps/backend add fastify fastify-plugin zod pg pino pino-pretty
pnpm --dir apps/backend add -D typescript tsx @types/node eslint prettier vitest
```

Add ORM (choose one):

```bash
# Prisma option
pnpm --dir apps/backend add prisma @prisma/client
pnpm --dir apps/backend exec prisma init
```

or

```bash
# Drizzle option
pnpm --dir apps/backend add drizzle-orm
pnpm --dir apps/backend add -D drizzle-kit
```

---

## 5) Shared package setup

For each shared package:

```bash
pnpm --dir packages/ui-contracts init
pnpm --dir packages/api-sdk init
pnpm --dir packages/config init
pnpm --dir packages/utils init
```

Install minimal shared deps:

```bash
pnpm --dir packages/ui-contracts add zod
pnpm --dir packages/api-sdk add ofetch zod
pnpm --dir packages/config add -D typescript eslint prettier
```

---

## 6) Local infrastructure (Docker Compose)

Create `infra/docker/docker-compose.yml` with:
- `postgres` (5432)
- `redis` (6379)
- optional `pgadmin`

Run:

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

---

## 7) Database migrations + seed

Prisma example:

```bash
pnpm --dir apps/backend exec prisma migrate dev --name init
pnpm --dir apps/backend exec prisma db seed
```

---

## 8) Turbo pipeline

Create `turbo.json`:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "dev": { "cache": false },
    "build": { "dependsOn": ["^build"], "outputs": [".output/**", "dist/**"] },
    "lint": {},
    "typecheck": {},
    "test": { "dependsOn": ["^build"] }
  }
}
```

---

## 9) Run all projects

```bash
pnpm install
pnpm dev
```

Expected:
- `client-web` running
- `admin-panel` running
- `backend` running

---

## 10) OpenAPI + SDK generation flow (recommended)

Backend:
- generate OpenAPI JSON from route schemas/controllers

SDK package:
- generate typed client from OpenAPI into `packages/api-sdk/src/generated`

Command shape:

```bash
pnpm --dir apps/backend run openapi:generate
pnpm --dir packages/api-sdk run generate
```

---

## 11) CI baseline checks

Set CI jobs for:
1. `pnpm install --frozen-lockfile`
2. `pnpm lint`
3. `pnpm typecheck`
4. `pnpm test`
5. `pnpm build`

---

## 12) Day-1 sanity checklist

- [ ] `pnpm dev` boots all apps
- [ ] Backend connects to Postgres and Redis
- [ ] Nuxt apps can call backend health endpoint
- [ ] First migration applied
- [ ] CI passes on initial branch
