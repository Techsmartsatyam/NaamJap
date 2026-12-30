# 03 — Web-to-Mobile Feature Mapping

| Web Feature | Backend API | Mobile Route | Status |
|---|---|---|---|
| Home Dashboard | `/content/daily-shlok`, `/content/granths`, `/content/panchang` | `app/index.tsx` | Updating to full parity |
| Naam Jap + 108 Mala | `/jap/sync` | `app/jap/index.tsx` | Implemented |
| Volume Button | Native Kotlin `VolumeButtonModule` | `useVolumeUpJap.ts` | Implemented (Dev Build) |
| Granth Library | `/content/granths` | `app/granth/index.tsx` | Implementing |
| Granth Reader | `/content/granths/:id` | `app/granth/[id].tsx` | Implementing |
| AI Assistant | `/ai/ask`, `/ai/feedback` | `app/ai/index.tsx` | Implementing |
| Profile & Sync | `/auth/*`, `/user/backup`, `/jap/sync` | `app/profile/index.tsx` | Implementing |
| Analytics | Local SQLite + `/jap/analytics` | `app/more/analytics.tsx` | Implementing |
| Sankalp | `/user/sankalp` | `app/more/sankalp.tsx` | Implementing |
| Journal | Local SQLite (`app_preferences`) | `app/more/journal.tsx` | Implementing |
| Reminders | `/user/reminders` | `app/more/reminders.tsx` | Implementing |
| Audio Library | `/content/audio` | `app/more/audio.tsx` | Implementing |
| Panchang | `/content/panchang` | `app/more/panchang.tsx` | Implementing |
| Collective Jap | `/groups/*` | `app/more/groups.tsx` | Implementing |
| Spiritual Quiz | `/content/quizzes` | `app/more/quiz.tsx` | Implementing |
| Granth Search | `/content/search` | `app/more/search.tsx` | Implementing |
| Admin Dashboard | `/admin/*` | `app/more/admin.tsx` | Implementing |
