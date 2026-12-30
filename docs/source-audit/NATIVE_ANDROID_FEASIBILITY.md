# 7. Native Android Feasibility Analysis

## 1. Physical Volume Button Naam Jap Counter
- **Standard Expo APIs**: **Not supported.** Neither Expo Go nor standard Expo SDK modules expose hardware `KeyEvent.KEYCODE_VOLUME_UP` interception.
- **Custom Native Module**: **Required.** An Expo Config Plugin / Expo Module in Kotlin (`android/.../VolumeButtonModule.kt`) overriding `onKeyDown(keyCode, event)` in `MainActivity` or a foreground `MediaSessionCompat` / `VolumeProviderCompat` listener.
- **Development Build**: **Mandatory** (`npx expo prebuild` + `expo run:android` / EAS Build).
- **Limitations & Conflicts**:
  - **Foreground**: Reliable when the app is active; returning `true` from `onKeyDown` suppresses the system volume HUD.
  - **Background / Screen Off**: Android restricts background key interception for normal apps. Only an active `MediaSession` (playing silent/devotional audio) or an AccessibilityService (discouraged by Play Store policy) can receive volume events when backgrounded.
  - **Recommendation**: Implement **Foreground Volume Up** first in Phase 2, and keep `hardwareBridge` as the JS interface.

## 2. Offline Naam Jap (`expo-sqlite`)
- **Feasible & Recommended**: Store `jap_events (event_id TEXT PRIMARY KEY, mantra_id TEXT, delta INTEGER, timestamp TEXT, synced INTEGER)` in SQLite. Guarantees ACID persistence across app kills and offline sessions.

## 3. Audio & Notifications
- **Audio**: `expo-av` (or `react-native-track-player` for lock-screen controls & background playback).
- **Notifications**: `expo-notifications` supports reliable local scheduled reminders on Android without a server, replacing the limited browser `Notification` API.
