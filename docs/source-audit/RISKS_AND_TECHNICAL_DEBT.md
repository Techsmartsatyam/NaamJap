# 9. Risks & Technical Debt

1. **Simulated Features Mistaken for Production**:
   - Audio (`speechSynthesis`), Panchang (3 static dates), and AI Assistant (keyword matching over 5 verses) are demos. Must be clearly separated from production roadmap.
2. **Local JSON Concurrency**:
   - `JsonRepository` in `backend/src/repositories/jsonStore.ts` holds an in-memory cache and writes the entire JSON file on every mutation—not safe for multi-instance or high-concurrency use.
3. **Demo Auth Secret & Passcode**:
   - `RADHA-ADMIN-DEMO` is hardcoded in `authRoutes.ts` for demo convenience. Must be removed before any public deployment.
4. **Unsecured Private State in Browser**:
   - `useAppStore.ts` persists `token` inside IndexedDB alongside app state. In React Native, `token` must move to `expo-secure-store`.
5. **Android Background Volume Button Policy**:
   - Google Play restricts `AccessibilityService` for non-accessibility apps; background volume-button counting must use a foreground/media-session approach or be scoped to foreground-only.
6. **Large Frontend Bundle**:
   - Vite production build reported `dist/assets/index-BQ0MqRO1.js` at `789.25 kB` (due to Recharts + Framer Motion). Web demo can use route-based code splitting later if needed.
