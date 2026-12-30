# Architecture — Radha Naam (Demo v0.1)

## 1. High-Level Overview
- **Frontend (`frontend/`)**: Offline-first React SPA with Zustand state management backed by IndexedDB (`idbGet`/`idbSet`) and a PWA service worker (`public/sw.js`).
- **Backend (`backend/`)**: Modular Express.js REST API with Zod request validation, Helmet security headers, CORS, rate limiting, and HMAC-signed demo tokens.
- **Persistence**:
  - Frontend: IndexedDB (`radha_naam_offline_db`) with `localStorage` fallback.
  - Backend: `JsonRepository` (`backend/src/repositories/jsonStore.ts`) reading/writing `backend/data/runtime-db.json`, structured for future replacement with MongoDB Atlas.

## 2. Mobile & Hardware Abstraction
- `hardwareBridge` (`frontend/src/services/hardwareAbstraction.ts`) decouples Naam Jap counting from input sources.
- Browser demo uses a simulated `Vol +1` button; future Capacitor Android builds can bridge `KeyEvent.KEYCODE_VOLUME_UP` to `hardwareBridge`.
