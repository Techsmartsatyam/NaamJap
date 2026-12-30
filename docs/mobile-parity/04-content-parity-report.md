# 04 — Content Parity Report

All spiritual content (Granths, Chapters, Verses, Daily Shlok, Audio metadata, Sample Panchang, Collective Groups, and Spiritual Quizzes) is served from the single shared `backend/src/data/seedData.ts` via `/api/content/*`, `/api/groups/*`, and `/api/ai/*`.
Mobile does not duplicate or invent any scripture verses, quiz questions, or Panchang entries.
