# 8. Database & Authentication Migration Plan

## Current Demo State
- `JsonRepository` (`backend/src/repositories/jsonStore.ts`) stores all collections in `backend/data/runtime-db.json`.
- `auth.ts` signs/verifies HMAC-SHA256 demo tokens and checks `adminPasscode === 'RADHA-ADMIN-DEMO'`.

## Target Production Migration (Backend)
1. **MongoDB Atlas + Mongoose**:
   - Replace `JsonRepository` with Mongoose models (`User`, `JapEvent`, `Sankalp`, `Reminder`, `JournalEntry`, `Granth`, `Chapter`, `Verse`, `AudioItem`, `PanchangDay`, `CollectiveGroup`, `QuizQuestion`, `AuditLog`, `AiFeedback`).
   - Add compound unique index on `JapEvent(userId, eventId)` for idempotent `/api/jap/sync`.
2. **Authentication & Security**:
   - **Argon2id** (`argon2` npm package) for password hashing.
   - **JWT**: Short-lived Access Token (15m) + Refresh Token (30d, stored in `expo-secure-store` on Android).
   - **Guest Onboarding**: Issue anonymous guest UUID locally in SQLite; allow seamless upgrade/merge on registration.
   - **RBAC**: Keep `requireAuth` + `requireRole('admin')` middleware pattern.
3. **Offline Sync & Conflict Resolution**:
   - Event-sourced `jap_events` with client-generated UUID `eventId` (already implemented in `/api/jap/sync`) prevents duplicates.
   - Last-write-wins (`updatedAt` timestamp) for Sankalps and Reminders.
4. **Future Python AI Service (`ai-service/`)**:
   - FastAPI service receives internal requests from Express with a shared service-to-service secret header (`X-Internal-Service-Key`), never handling user passwords or JWT issuance directly.
