# 6. React Native + Expo Migration Analysis

## Reusable vs. Rewrite Matrix
- **100% Reusable (TypeScript)**: `frontend/src/types/index.ts`, `hardwareAbstraction.ts` (`hardwareBridge`), core Zustand store logic in `useAppStore.ts` (once storage is abstracted).
- **Adaptable**: `frontend/src/services/api.ts` (replace `import.meta.env.VITE_API_BASE_URL` with `process.env.EXPO_PUBLIC_API_BASE_URL`).
- **Full Rewrite Required**:
  - `AppLayout.tsx` & `App.tsx` -> **Expo Router** (`app/_layout.tsx` + `(tabs)/` for Home, Naam Jap, Granth, Spiritual AI, Profile + stack screens for Analytics, Sankalp, Journal, Reminders, Audio, Panchang, Groups, Quiz, Search, Admin).
  - All 16 pages (`frontend/src/pages/*.tsx`) -> React Native `View`, `Text`, `Pressable`, `ScrollView`, `FlatList`, `TextInput` styled with `StyleSheet` (recommended over NativeWind for predictable Tailwind v4-free builds).
  - `VirtualMala.tsx` -> `react-native-svg` + `react-native-reanimated`.
  - `AnalyticsPage.tsx` -> `react-native-gifted-charts` or `victory-native`.
  - `indexedDb.ts` -> `expo-sqlite` (structured tables for `jap_events`, `sankalps`, `journal`, `reminders`, `kv_state`).
  - Auth token storage -> `expo-secure-store` (instead of storing `token` in plain local storage).

## Expo SDK & Build Requirements
- **Expo SDK 52+** (matches React 18 / TypeScript 5.x).
- **Expo Development Build (`expo-dev-client`)**: Required because custom native Android Kotlin code (Volume Up interception) cannot run in Expo Go.
- **Android Permissions**: `VIBRATE` (haptics), `POST_NOTIFICATIONS` (Android 13+ reminders), `FOREGROUND_SERVICE` / `WAKE_LOCK` (if background audio is added).
