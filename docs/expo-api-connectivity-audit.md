# Expo API Connectivity Audit (`mobile/`)

## 1. API Base URL References Found
Searched `mobile/src` and `mobile/app` for `API_BASE_URL`, `EXPO_PUBLIC_API_BASE_URL`, `fetch(`, `localhost`, `10.0.2.2`, `172.22.0.35`, `onrender.com`, and `http(s)://`:

| File | Line | Usage |
|---|---:|---|
| [mobile/src/utils/constants.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/utils/constants.ts) | 5 | `PRODUCTION_API_BASE_URL = 'https://naamjap-1d2r.onrender.com/api'` |
| [mobile/src/utils/constants.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/utils/constants.ts) | 7-9 | `API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL \|\| PRODUCTION_API_BASE_URL).replace(/\/+$/, '')` |
| [mobile/src/services/authService.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/services/authService.ts) | 1, 28, 50, 57 | Imports `API_BASE_URL` & `API_TIMEOUT_MS`; uses internal `requestJson()` with `fetch(\`${API_BASE_URL}${path}\`)` |
| [mobile/src/services/contentApi.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/services/contentApi.ts) | 1, 19, 36 | Imports `API_BASE_URL` & `API_TIMEOUT_MS`; exports `apiFetch()` with `fetch(\`${API_BASE_URL}${path}\`)` |
| [mobile/app/_layout.tsx](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app/_layout.tsx) | 8, 25-39 | Temporary `__DEV__`-only `GET ${API_BASE_URL}/health` connectivity check |

## 2. Verification of `constants.ts`
- **Confirmed**: `mobile/src/utils/constants.ts` reads `process.env.EXPO_PUBLIC_API_BASE_URL` first, trims trailing slashes, and falls back only to `PRODUCTION_API_BASE_URL` (`https://naamjap-1d2r.onrender.com/api`).

## 3. Shared API Client Check (`authService` vs Daily Shlok)
- **Same base URL & timeout**: Both `authService.ts` and `contentApi.ts` (used by Daily Shlok in `mobile/app/index.tsx`) import `API_BASE_URL` and `API_TIMEOUT_MS` (`20000` ms) from `mobile/src/utils/constants.ts`.
- **Separate wrapper functions**: `authService.ts` defines an internal `requestJson()` helper (which also attaches `.status` to thrown errors and produces friendlier network/timeout error messages), whereas `contentApi.ts` exports `apiFetch()`. Both hit the exact same backend origin.

## 4. Stale Local / Hardcoded URL Check
- **Result**: **0** occurrences of `localhost`, `10.0.2.2`, `172.22.0.35`, or port `8001` remain in `mobile/src` or `mobile/app`.
- The only hardcoded URL is the fallback `PRODUCTION_API_BASE_URL` in `constants.ts` (`https://naamjap-1d2r.onrender.com/api`), matching `mobile/.env`.

## 5. Temporary Dev-Only `GET /health` Check Added
Added a `__DEV__`-guarded `useEffect` in [mobile/app/_layout.tsx](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app/_layout.tsx) that runs once on app mount and logs:
- `[API Health Check] Testing ${healthUrl}`
- `[API Health Check] Status: <status> <statusText>`
- `[API Health Check] Response: <body>` (or `[API Health Check] Failed: <error>`)

> Remove this temporary `useEffect` before building a final production release.

## 6. Verification Results
- **Live Render Health Check** (`GET https://naamjap-1d2r.onrender.com/api/health`): **PASS (HTTP 200)**
  ```json
  {"success":true,"api":"running","database":"connected","message":"OK","data":{"status":"ok","service":"radha-naam-backend","version":"0.1.0-demo","database":"connected","uptimeSeconds":431},"timestamp":"2026-12-31T05:34:06.851Z"}
  ```
- **Mobile TypeScript Check (`tsc --noEmit`)**: **PASS**
- **Mobile Unit Tests (`node --test tests/*.test.mjs`)**: **PASS (2/2)**
- **No changes** were made to authentication, backend, or database logic.
