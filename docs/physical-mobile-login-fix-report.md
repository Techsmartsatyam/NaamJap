# Physical Mobile Login Connection Fix Report

**Status: CODE FIXED & PC LAN VERIFIED — Physical Android Device Verification Pending**

## 1. Root Causes Identified
1. **No Windows Firewall Inbound Rule for Port `8001`**: Checked via `Get-NetFirewallRule`; no rule allowing inbound TCP `8001` exists, which blocks physical phones on the LAN from reaching the backend even though the backend listens on `0.0.0.0:8001`.
2. **Expo Host Detection Edge Cases**: `constants.ts` previously checked only `Constants.expoConfig?.hostUri`. In some Expo Go / Dev Build launches, the LAN IP is exposed via `expoGoConfig.debuggerHost` or `NativeModules.SourceCode.scriptURL`.
3. **Missing Android Cleartext Config**: `mobile/app.json` did not explicitly set `android.usesCleartextTraffic: true` for HTTP dev traffic in standalone/dev builds.
4. **No Request Timeout / Clear Network Error**: `authService.ts` and `contentApi.ts` had no `AbortController` timeout, so unreachable LAN requests could hang and leave errors unclear.

## 2. Exact Files Changed
- [mobile/src/utils/constants.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/utils/constants.ts): Added `API_TIMEOUT_MS = 12000` and improved `resolveDevApiBaseUrl()` to check:
  1. `EXPO_PUBLIC_API_BASE_URL` (explicit override)
  2. `Constants.expoConfig?.hostUri`
  3. `Constants.expoGoConfig?.debuggerHost`
  4. `NativeModules.SourceCode.scriptURL`
  5. Fallback to `http://10.0.2.2:8001/api` only when no LAN host is detected (Android emulator).
- [mobile/src/services/authService.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/services/authService.ts): Added `AbortController` 12s timeout and clear error messages displaying the exact `API_BASE_URL` on timeout or connection failure (always clears `authStore` loading state via thrown error).
- [mobile/src/services/contentApi.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/services/contentApi.ts): Added `AbortController` 12s timeout and clear timeout error message.
- [mobile/app.json](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app.json): Added `"usesCleartextTraffic": true` under `expo.android`.
- [mobile/.env.example](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/.env.example): Documented `EXPO_PUBLIC_API_BASE_URL=http://172.22.0.35:8001/api`.

*(Existing MongoDB authentication, MSG91 OTP implementation, and backend business logic were NOT modified.)*

## 3. Exact Windows Firewall Command (Run as Administrator PowerShell)
```powershell
New-NetFirewallRule -DisplayName "Radha Naam Backend 8001" -Direction Inbound -Protocol TCP -LocalPort 8001 -Action Allow -Profile Private
```
If your PC is connected via Ethernet (`172.22.0.35`) and your phone is on a different/isolated Wi-Fi subnet, either:
- Put both devices on the same router/LAN subnet (non-isolated), **or**
- Set `mobile/.env` to the reachable backend URL (e.g., via `EXPO_PUBLIC_API_BASE_URL=http://<reachable-ip>:8001/api`).

## 4. Verification Results
| Check | Result |
|---|---|
| `GET http://172.22.0.35:8001/api/health` (from PC) | **PASS** (`api: "running"`, `database: "connected"`) |
| `npm.cmd --prefix mobile run typecheck` (`tsc --noEmit`) | **PASS** |
| `npm.cmd --prefix mobile test` | **PASS (2/2)** |
| Health & Login from physical Android phone | **NOT EXECUTED** (requires physical phone on same LAN + Firewall rule above) |

## 5. How to Verify on Physical Android Phone
1. Run the Firewall rule above in Administrator PowerShell.
2. On your phone's browser (connected to the same network), open: `http://172.22.0.35:8001/api/health` and confirm JSON returns `"database":"connected"`.
3. Restart Expo Go (`r` in Metro terminal) and test Email/Password Login.
