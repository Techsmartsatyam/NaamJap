# 01 — Complete Web Feature Inventory (`frontend/`)

1. **Home Dashboard** (`HomePage.tsx`): Welcome banner, Quick Start Naam Jap, Today/Malas/Lifetime stats, Daily Shlok (bookmark + copy card), Sankalp/Audio/Panchang/AI/Quiz/Collective Jap shortcuts, Granth categories preview.
2. **Naam Jap Counter** (`NaamJapPage.tsx`): Tap counter, Undo, Reset with confirmation, Sound/Vibration/Mala Animation toggles.
3. **Volume Button Counting** (`NaamJapPage.tsx`, `hardwareAbstraction.ts`): Simulated `Vol +1` button in browser.
4. **Virtual 108-Bead Mala** (`VirtualMala.tsx`): Circular 108-bead SVG + Meru bead.
5. **Custom Mantra Selection** (`NaamJapPage.tsx`, `useAppStore.ts`): 5 presets + custom mantras.
6. **Offline Mode** (`indexedDb.ts`, `sw.js`, `AppLayout.tsx`): IndexedDB + PWA + Online/Offline badge.
7. **Personal Analytics** (`AnalyticsPage.tsx`): Daily/weekly/monthly Recharts bar chart, mantra breakdown, calendar history.
8. **Sankalp System** (`SankalpPage.tsx`): Create, increment (+108), complete/reopen, delete goals.
9. **Jap Reminders** (`RemindersPage.tsx`): Create, toggle, delete reminders + Notification permission.
10. **Backup & Sync** (`ProfilePage.tsx`): Demo auth, Sync Jap events, Backend backup/restore, JSON export/import.
11. **Spiritual Journal** (`JournalPage.tsx`): Private local journal with search, date, create/delete.
12. **Digital Dharmik Granth Library** (`GranthLibraryPage.tsx`): 10 categories (`sample_available` vs `catalog_only`).
13. **Multilingual Granth Reader** (`GranthReaderPage.tsx`): Chapter tabs, Sanskrit/transliteration/Hindi/English, font size, bookmarks, progress.
14. **Daily Shlok** (`HomePage.tsx`): Verified daily verse from `/api/content/daily-shlok`.
15. **Devotional Audio Library** (`AudioLibraryPage.tsx`): Category filter, TTS/432Hz synth demo.
16. **Panchang & Festival Calendar** (`PanchangPage.tsx`): Sample Panchang dates & festival details.
17. **AI Spiritual Assistant** (`AiAssistantPage.tsx`): Suggested questions, deterministic retrieval, references, feedback.
18. **Granth Search** (`GranthSearchPage.tsx`): Keyword search + granth filter.
19. **Collective Naam Jap** (`CollectiveJapPage.tsx`): Create/join/leave groups, +1/+108 shared count.
20. **Spiritual Quiz** (`QuizPage.tsx`): Verified MCQs, score, explanations, history.
21. **Admin Dashboard** (`AdminDashboardPage.tsx`): Protected by `admin` role, overview, granth draft/publish, audit logs.
