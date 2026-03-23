# Environment Matrix

## 1) Files

- `.env.example` (root reference values)
- `apps/backend/.env`
- `apps/client-web/.env`
- `apps/admin-panel/.env`

---

## 2) Backend Environment Variables

- `NODE_ENV` = development | test | production
- `PORT` = backend port
- `DATABASE_URL` = postgres connection string
- `REDIS_URL` = redis connection string
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_TTL`
- `JWT_REFRESH_TTL`
- `CORS_ORIGINS`
- `LOG_LEVEL`
- `APP_BASE_URL`
- `WEBHOOK_SIGNING_SECRET_<PROVIDER>`
- `PAYMENT_PROVIDER` (e.g., stripe)
- `PAYMENT_API_KEY`
- `EMAIL_PROVIDER`
- `EMAIL_API_KEY`
- `FEATURE_FLAGS_SOURCE` (db|env)

---

## 3) Client Web Environment Variables

- `NUXT_PUBLIC_API_BASE_URL`
- `NUXT_PUBLIC_APP_NAME`
- `NUXT_PUBLIC_DEFAULT_CURRENCY`
- `NUXT_PUBLIC_ENABLE_REVIEWS` (optional)
- `NUXT_PUBLIC_ENABLE_WISHLIST` (optional)

---

## 4) Admin Panel Environment Variables

- `NUXT_PUBLIC_API_BASE_URL`
- `NUXT_PUBLIC_ADMIN_APP_NAME`
- `NUXT_PUBLIC_ENABLE_AUDIT_VIEW`
- `NUXT_PUBLIC_ENABLE_ADVANCED_REPORTS` (optional)

---

## 5) Environment-Specific Notes

## local
- Postgres/Redis via Docker Compose
- relaxed CORS for localhost ports only

## dev/staging
- managed DB/Redis recommended
- separate webhook secrets
- seeded sample data allowed

## production
- strict CORS
- secrets from vault/secret manager
- backups + migration safeguards mandatory
