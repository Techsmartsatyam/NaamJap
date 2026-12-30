# Volume Button & Bottom Navigation Bar Implementation Report

## 1. Files Changed / Created
- `mobile/src/components/navigation/DevotionalTabBar.tsx` (Created): Custom fixed bottom tab bar with `useSafeAreaInsets().bottom`, active pill highlight, `Ionicons`, and Light/Dark/Devotional theme support.
- `mobile/app/_layout.tsx` (Modified): Wired `DevotionalTabBar` into `<Tabs tabBar={...}>`.
- `mobile/plugins/withVolumeButton.js` (Created): Expo Config Plugin injecting `VolumeButtonModule.kt`, `VolumeButtonPackage.kt`, and `MainActivity.dispatchKeyEvent` hook for `KEYCODE_VOLUME_UP` (`ACTION_DOWN`, `repeatCount == 0`).
- `mobile/app.json` (Modified): Registered `./plugins/withVolumeButton`.
- `mobile/src/hooks/useVolumeUpJap.ts` (Created): Foreground + focused-screen-only listener with graceful Expo Go fallback.
- `mobile/app/jap/index.tsx` (Modified): Wired `useVolumeUpJap(handleIncrement)`.

## 2. Expo Go vs. Development Build
- **Expo Go**: `DevotionalTabBar` and all existing Jap features work in Expo Go. Physical Volume Up **cannot** work in Expo Go because Expo Go does not include custom Kotlin native modules; `useVolumeUpJap` safely no-ops.
- **Android Development Build**: Required to test physical Volume Up:
  ```bash
  cd mobile
  npx expo prebuild --platform android
  npx expo run:android
  ```

## 3. Verification Results
- `npm --prefix mobile run typecheck` (`tsc --noEmit`): **PASS**
- `npm --prefix mobile test` (`node --test tests/*.test.mjs`): **PASS (2/2)**
- **Physical Android Device Volume Up Test**: **NOT EXECUTED** in this environment (requires physical Android device + `npx expo run:android` development build).
