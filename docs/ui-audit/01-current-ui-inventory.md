# 01 — Current UI Inventory

## Mobile App (`mobile/`, Expo SDK `~58.1.5`, React Native `0.88.2`)
### Existing Screens
1. **Home Dashboard** (`mobile/app/index.tsx`): Hero card, "Start Naam Jap" CTA, active mantra `JapProgress` card, offline SQLite info card.
2. **Naam Jap Counter** (`mobile/app/jap/index.tsx`): Horizontal mantra chips, `JapCounter` circular tap button, `CounterControls` (Undo/Reset), `JapProgress`, `VirtualMala` (108-bead SVG).
3. **Settings** (`mobile/app/settings/index.tsx`): Haptics toggle (`Switch`), SQLite status card, hardware volume button notice.
4. **Navigation** (`mobile/app/_layout.tsx`): 3-tab bottom bar (`Home`, `Naam Jap`, `Settings`) using `expo-router` `Tabs` (default icons/no custom vector icons yet).

### Missing Screens (Requested in Audit Scope)
- **Splash Screen**: Only default `app.json` icon/adaptiveIcon; no custom devotional splash screen.
- **Onboarding**: Not implemented in `mobile/`.
- **Authentication / User Profile**: Not implemented in `mobile/` (exists as Demo Auth in `frontend/src/pages/ProfilePage.tsx`).
- **Jap History**: Not implemented in `mobile/` (exists in `frontend/src/pages/AnalyticsPage.tsx`).
- **Theme Selection / Dark Mode**: Not implemented; `mobile/app.json` is locked to `"userInterfaceStyle": "light"`.
- **Spiritual Knowledge (Granth / Shlok / AI / Quiz)**: Not implemented in `mobile/` (exists in `frontend/src/pages/`).
