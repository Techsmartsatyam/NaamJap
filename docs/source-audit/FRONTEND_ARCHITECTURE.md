# 4. Frontend Architecture Audit

## Entry Point & Routing
- `frontend/src/main.tsx` registers `/sw.js` and renders `<App />`.
- `frontend/src/App.tsx` uses `react-router-dom` (`BrowserRouter`, `Routes`, `Route`) with `AppLayout` wrapping 16 pages.

## State Management & Persistence
- `frontend/src/stores/useAppStore.ts` (Zustand) holds all client state: `mantras`, `selectedMantraId`, `sessionCounts`, `lifetimeCounts`, `events`, `soundEnabled`, `vibrationEnabled`, `malaAnimationEnabled`, `sankalps`, `reminders`, `journal`, `bookmarks`, `readingProgress`, `quizHistory`, `user`, `token`.
- `saveToIdb()` persists state asynchronously to IndexedDB (`frontend/src/services/indexedDb.ts`) with `localStorage` fallback.

## Browser-Specific Dependencies (Cannot Reuse Directly in React Native)
- **DOM & CSS**: HTML elements (`div`, `button`, `input`, `svg`), Tailwind CSS v4 (`index.css`), `react-router-dom`.
- **Browser APIs**: `window.AudioContext` (`NaamJapPage.tsx`, `AudioLibraryPage.tsx`), `window.speechSynthesis` (`AudioLibraryPage.tsx`), `navigator.vibrate`, `navigator.onLine`, `navigator.clipboard`, `Notification.requestPermission()`, `Blob` / `URL.createObjectURL`, `indexedDB` / `localStorage`.
- **Web Libraries**: `framer-motion`, `recharts`, `lucide-react` (needs `lucide-react-native`).

## Reusable Logic
- `useAppStore.ts` state shape and actions (decouple `saveToIdb` behind a storage adapter).
- `services/api.ts` (`fetch` works natively in React Native; only `import.meta.env` needs `expo-constants` or `process.env.EXPO_PUBLIC_*`).
- `services/hardwareAbstraction.ts` (`hardwareBridge` pub/sub pattern).
- `types/index.ts` (100% reusable).
