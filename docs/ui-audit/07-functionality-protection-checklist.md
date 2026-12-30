# 07 — Functionality Protection Checklist

Before and after any UI redesign, verify these existing behaviors remain 100% intact:
- [ ] `mobile/src/features/jap/japLogic.ts`: `calculateMalaState` (108-bead rollover) and `canAcceptTap` (120ms rapid-tap guard) unchanged.
- [ ] `mobile/src/features/jap/japStore.ts`: `initialize`, `selectMantra`, `increment`, `undo`, `reset`, `toggleHaptics` preserved.
- [ ] `mobile/src/database/migrations.ts` & `japRepository.ts`: `jap_sessions`, `daily_progress`, `app_preferences` SQLite tables preserved.
- [ ] `mobile/src/hooks/useHaptics.ts`: Light tap and round-complete haptics preserved.
- [ ] `frontend/` (port `5180`) and `backend/` (port `8001`) completely untouched.
- [ ] `npm --prefix mobile run typecheck` and `npm --prefix mobile test` pass after every UI change.
