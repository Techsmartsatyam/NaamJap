# API Documentation — Radha Naam Backend (Demo v0.1)

Base URL: `http://localhost:8001/api`

## Health
- `GET /api/health` — Returns service status and uptime.

## Authentication (Demo)
- `POST /api/auth/login` — Body: `{ name, role: 'user' | 'admin', adminPasscode? }`. Returns `{ user, token }`.
- `GET /api/auth/me` — Requires `Authorization: Bearer <token>`.

## Naam Jap & Analytics
- `POST /api/jap/sync` — Requires auth. Deduplicates by `eventId`.
- `GET /api/jap/analytics` — Requires auth. Returns synced totals.

## User Features (Authenticated)
- `GET/POST /api/user/sankalp`, `PATCH/DELETE /api/user/sankalp/:id`
- `GET/POST /api/user/reminders`, `PATCH/DELETE /api/user/reminders/:id`
- `GET/POST /api/user/backup` — Private per-user backup & restore.

## Content & Knowledge
- `GET /api/content/granths`
- `GET /api/content/granths/:id`
- `GET /api/content/daily-shlok`
- `GET /api/content/search?q=&granthId=`
- `GET /api/content/audio`
- `GET /api/content/panchang?date=`
- `GET /api/content/quizzes`

## AI Assistant (Deterministic Demo)
- `POST /api/ai/ask` — Body: `{ question }`.
- `POST /api/ai/feedback` — Body: `{ question, helpful, note? }`.

## Collective Naam Jap
- `GET /api/groups`, `POST /api/groups`
- `POST /api/groups/:id/join`, `POST /api/groups/:id/leave`, `POST /api/groups/:id/increment`

## Admin (Requires `role: 'admin'`)
- `GET /api/admin/overview`
- `GET/POST /api/admin/granths`, `PATCH /api/admin/granths/:id/status`
- `GET/POST /api/admin/verses`
- `GET/POST /api/admin/quizzes`
- `GET /api/admin/ai-feedback`
