# 5. Backend Architecture Audit

## Server & Middleware (`backend/src/app.ts`, `backend/src/server.ts`)
- Express `^4.21.2` with `helmet()`, `cors({ origin: env.corsOrigin })`, `express.json({ limit: '512kb' })`, `rateLimit({ windowMs: 15*60*1000, max: 300 })`.
- Centralized `notFoundHandler` and `errorHandler` (`AppError`, `ZodError`).
- `GET /api/health` returns `{ status: 'ok', service: 'radha-naam-backend', version: '0.1.0-demo', uptimeSeconds }`.

## Authentication & Authorization (`backend/src/middleware/auth.ts`)
- Demo HMAC-SHA256 token (`signDemoToken`, `verifyDemoToken`) using `env.demoTokenSecret`.
- `requireAuth` checks `Authorization: Bearer <token>`.
- `requireRole('admin')` enforces server-side RBAC.
- Admin demo login requires passcode `RADHA-ADMIN-DEMO` (`authRoutes.ts`).

## Persistence (`backend/src/repositories/jsonStore.ts`)
- `JsonRepository` reads/writes `backend/data/runtime-db.json` seeded from `seedData.ts`.
- Cleanly isolated behind `dbRepo.read()` / `dbRepo.write()`, ready to be replaced by MongoDB Atlas + Mongoose.

## Mobile Readiness Assessment
- **Zero browser coupling**: Backend is pure JSON REST APIs with Bearer token auth.
- **CORS**: Native mobile apps (React Native `fetch`) do not enforce browser CORS, so existing CORS config will not block Android, while keeping `http://localhost:5180` working for the web demo.
- **Tests**: `backend/tests/api.test.mjs` has 5 passing tests covering health, granths, 401/403/200 RBAC, and AI deterministic demo.
