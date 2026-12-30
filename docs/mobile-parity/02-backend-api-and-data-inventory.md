# 02 — Backend API & Data Inventory (`backend/`)

- **Health**: `GET /api/health`
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Jap**: `POST /api/jap/sync` (dedup by `eventId`), `GET /api/jap/analytics`
- **User Features (Auth Required)**:
  - `GET/POST/PATCH/DELETE /api/user/sankalp`
  - `GET/POST/PATCH/DELETE /api/user/reminders`
  - `GET/POST /api/user/backup`
- **Content**:
  - `GET /api/content/granths`, `GET /api/content/granths/:id`
  - `GET /api/content/daily-shlok`
  - `GET /api/content/search?q=&granthId=`
  - `GET /api/content/audio`, `GET /api/content/panchang?date=`, `GET /api/content/quizzes`
- **AI Demo**: `POST /api/ai/ask`, `POST /api/ai/feedback`
- **Collective Jap**: `GET/POST /api/groups`, `POST /api/groups/:id/join|leave|increment`
- **Admin (Admin Role)**: `GET /api/admin/overview`, `GET/POST/PATCH /api/admin/granths`, `GET/POST /api/admin/verses`, `GET/POST /api/admin/quizzes`, `GET /api/admin/ai-feedback`
