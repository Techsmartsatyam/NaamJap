# 06 — Mobile Integration Report (`mobile/`)

## 1. Shared Backend & Data Integration
All mobile screens consume the existing Express backend (`EXPO_PUBLIC_API_BASE_URL`, defaulting to `http://10.0.2.2:8001/api`) via `mobile/src/services/contentApi.ts` and `mobile/src/services/authService.ts`. No duplicate backend endpoints or separate mobile account database were introduced.

## 2. Navigation Architecture (5 Primary Tabs)
Updated `mobile/src/components/navigation/DevotionalTabBar.tsx` and `mobile/app/_layout.tsx` to match the web platform's mobile bottom navigation:
1. **Home** (`app/index.tsx`): Welcome banner, Quick Start Naam Jap CTA, active mantra stats (`JapProgress`), Daily Shlok (`/content/daily-shlok`), 6 feature shortcuts, and Granth Library preview (`/content/granths`).
2. **Naam Jap** (`app/jap/index.tsx`): Mantra selector, tap counter, 108-bead virtual mala, undo/reset, haptics, native Volume Up hook (dev build), and account-backed Save Records gate.
3. **Granth** (`app/granth/index.tsx` & `app/granth/[id].tsx`): 10 categories from `/content/granths`, chapter tabs, Sanskrit/transliteration/Hindi/English meanings, and font-size controls.
4. **AI** (`app/ai/index.tsx`): Suggested questions and deterministic retrieval over verified sample verses via `/ai/ask`.
5. **Profile** (`app/profile/index.tsx`): Account/Sync card (Login, Sign Up, Logout, `POST /api/jap/sync`) and navigation grid to all secondary screens:
   - `app/more/analytics.tsx`
   - `app/more/sankalp.tsx`
   - `app/more/journal.tsx` (private local SQLite)
   - `app/more/reminders.tsx`
   - `app/more/audio.tsx`
   - `app/more/panchang.tsx`
   - `app/more/groups.tsx`
   - `app/more/quiz.tsx`
   - `app/more/search.tsx`
   - `app/more/admin.tsx`
   - `app/settings/index.tsx`

## 3. Authentication & Offline Persistence
- Auth tokens are stored in `expo-secure-store` (`radha_naam_auth_token`).
- Offline Naam Jap counts, daily progress, theme preference, and private journal entries are persisted locally in Expo SQLite (`radha_naam_mobile.db`).
- Guest users can use core Naam Jap offline without logging in and are gated by `SaveRecordAuthModal` when attempting account-backed sync.

## 4. Known Scope Differences vs. Web Demo
- **Audio playback**: Mobile displays shared audio metadata; native audio playback (`expo-av`) is deferred to a dedicated media phase.
- **Reminders notifications**: Mobile manages synced reminder records; native local alarm scheduling (`expo-notifications`) is deferred to a native phase.
- **Admin Dashboard**: Mobile verifies `admin` role and directs full content CRUD/audit logs to the web Admin Dashboard.
- **Charts & Export**: Mobile Analytics shows summary cards from SQLite; interactive chart libraries and JSON file export/import are deferred.
- **Physical Volume Up**: Implemented via custom Kotlin Expo Config Plugin (`withVolumeButton.js`); requires an Android Development Build (`npx expo run:android`).
