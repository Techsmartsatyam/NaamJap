# 06 — UI Redesign Roadmap

1. **Step 1 — Theme Engine & Dark Mode**: Extend `mobile/src/theme/` with `ThemeProvider` supporting Light (`Vrindavan Ivory`), Dark (`Sandhya Dark`), and `Yamuna Peacock`, persisted in `app_preferences` SQLite table.
2. **Step 2 — Navigation & Icons**: Add `@expo/vector-icons` to `mobile/app/_layout.tsx` and SafeArea-aware tab bar styling.
3. **Step 3 — Unified Naam Jap & Mala Ergonomics**: Integrate `JapCounter` + `VirtualMala` above the fold for one-handed thumb tapping without scrolling.
4. **Step 4 — Home Dashboard & Settings Polish**: Add subtle lotus header motif, loading/error banners from `useJapStore`, and theme selector in `settings/index.tsx`.
5. **Step 5 — New Screens (Phase 3+)**: Custom Splash, Guest Onboarding, Jap History, and Granth Reader.
