# 2. Complete Source Code Audit

## Root Files
- `package.json`: Root scripts (`setup`, `dev` with `concurrently --kill-others --kill-others-on-fail`, `build`, `test`, `start`).
- `.gitignore`: Ignores `node_modules/`, `dist/`, `build/`, `.env*`, `backend/data/runtime-*.json`.
- `README.md`: Quick start, ports (`5180`, `8001`), scripts.

## Backend (`backend/`)
- `backend/package.json`, `backend/tsconfig.json`, `backend/.env.example`
- `backend/src/config/env.ts`: `port` (default `8001`), `nodeEnv`, `corsOrigin` (default `http://localhost:5180`), `demoTokenSecret`.
- `backend/src/server.ts`: Initializes `dbRepo.init()` and starts Express server.
- `backend/src/app.ts`: Configures `helmet()`, `cors()`, `express.json({ limit: '512kb' })`, `rateLimit()`, `/api/health`, route mounts, `notFoundHandler`, `errorHandler`.
- `backend/src/middleware/auth.ts`: `signDemoToken`, `verifyDemoToken` (HMAC-SHA256), `requireAuth`, `requireRole('admin' | 'user')`.
- `backend/src/middleware/validate.ts`: `validateBody(schema)` using Zod.
- `backend/src/middleware/errorHandler.ts`: Handles `AppError`, `ZodError`, and generic errors.
- `backend/src/utils/AppError.ts`, `backend/src/utils/response.ts`: `sendSuccess`, `sendError`.
- `backend/src/models/types.ts`: TypeScript interfaces (`Granth`, `Chapter`, `Verse`, `AudioItem`, `PanchangDay`, `CollectiveGroup`, `QuizQuestion`, `SankalpItem`, `ReminderItem`, `JapEventRecord`, `BackupRecord`, `AuditLog`, `AiFeedback`, `DatabaseSchema`).
- `backend/src/repositories/jsonStore.ts`: `JsonRepository` reading/writing `backend/data/runtime-db.json`.
- `backend/src/data/seedData.ts`: Verified sample scriptures, 10 granth categories, TTS/synth audio items, sample Panchang, groups, quizzes.
- `backend/src/validators/schemas.ts`: Zod schemas for auth, jap sync, sankalp, reminders, backup, AI query/feedback, groups, admin CRUD.
- `backend/src/routes/`:
  - `authRoutes.ts` (`/api/auth/login`, `/api/auth/me`)
  - `japRoutes.ts` (`/api/jap/sync`, `/api/jap/analytics`)
  - `userFeaturesRoutes.ts` (`/api/user/sankalp`, `/api/user/reminders`, `/api/user/backup`)
  - `contentRoutes.ts` (`/api/content/granths`, `/granths/:id`, `/daily-shlok`, `/search`, `/audio`, `/panchang`, `/quizzes`)
  - `aiRoutes.ts` (`/api/ai/ask`, `/api/ai/feedback`)
  - `groupRoutes.ts` (`/api/groups`, `/:id/join`, `/:id/leave`, `/:id/increment`)
  - `adminRoutes.ts` (`/api/admin/overview`, `/granths`, `/verses`, `/quizzes`, `/ai-feedback`)
- `backend/tests/api.test.mjs`: 5 integration tests using `node:test` against `createApp()`.

## Frontend (`frontend/`)
- `frontend/package.json`, `frontend/tsconfig.json`, `frontend/vite.config.ts` (port `5180`, `/api` proxy to `8001`), `frontend/.env.example`, `frontend/index.html`, `frontend/src/vite-env.d.ts`.
- `frontend/public/`: `manifest.webmanifest`, `sw.js`, `lotus.svg`.
- `frontend/src/main.tsx`: Registers `/sw.js` and mounts `App`.
- `frontend/src/App.tsx`: `BrowserRouter` + 16 routes inside `AppLayout`, hydrates Zustand store on mount.
- `frontend/src/index.css`: Tailwind v4 `@theme` palette (`#FFF8E7`, `#D98BA0`, `#E8A34B`, `#803D45`, `#28665B`, `#392B25`).
- `frontend/src/layouts/AppLayout.tsx`: Desktop sidebar, mobile bottom nav (5 tabs), online/offline badge.
- `frontend/src/components/VirtualMala.tsx`: 108-bead SVG mala with Framer Motion animation.
- `frontend/src/services/api.ts`: `apiFetch<T>()` wrapper.
- `frontend/src/services/indexedDb.ts`: `idbGet`, `idbSet` with `localStorage` fallback.
- `frontend/src/services/hardwareAbstraction.ts`: `hardwareBridge` pub/sub for Volume Up simulation.
- `frontend/src/stores/useAppStore.ts`: Zustand store managing mantras, counts, events, sankalps, reminders, journal, bookmarks, readingProgress, quizHistory, demo auth.
- `frontend/src/pages/`: `HomePage.tsx`, `NaamJapPage.tsx`, `AnalyticsPage.tsx`, `SankalpPage.tsx`, `RemindersPage.tsx`, `JournalPage.tsx`, `ProfilePage.tsx`, `GranthLibraryPage.tsx`, `GranthReaderPage.tsx`, `AudioLibraryPage.tsx`, `PanchangPage.tsx`, `AiAssistantPage.tsx`, `GranthSearchPage.tsx`, `CollectiveJapPage.tsx`, `QuizPage.tsx`, `AdminDashboardPage.tsx`.
