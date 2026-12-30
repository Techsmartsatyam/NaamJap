# 04 — Navigation & UX Analysis

## Current Navigation (`mobile/app/_layout.tsx`)
- Uses `expo-router` `Tabs` with 3 routes: `index` (Home), `jap/index` (Naam Jap), `settings/index` (Settings).
- Missing `tabBarIcon`s make tabs feel unfinished compared to `frontend/src/layouts/AppLayout.tsx` (which uses `lucide-react`).

## Recommended UX & Navigation Improvements
1. **Add Vector Icons**: Use `@expo/vector-icons` (`Ionicons` or `MaterialCommunityIcons`) in `Tabs.Screen` `options.tabBarIcon`.
2. **4-5 Primary Tabs (As Features Roll Out)**: `Home`, `Naam Jap`, `Granth` (Phase 3), `History` (Phase 3), `Settings`.
3. **Naam Jap Ergonomics**: Combine or compact `JapCounter` + `VirtualMala` (e.g., mala ring surrounding the tap area, or a toggleable compact header) so 100% of the counting experience fits **above the fold** on 5.5"–6.7" Android screens without scrolling.
4. **Loading, Empty & Error States**: `useJapStore` has `loading` and `error` fields, but `index.tsx` and `jap/index.tsx` do not yet render loading/error banners. Add graceful inline states.
