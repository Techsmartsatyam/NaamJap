# Phase 2C — MSG91 Real Mobile OTP Authentication Report

**Status: PARTIAL (Code Complete & Verified; Real SMS Delivery Pending MSG91 Credentials)**

## 1. Files Created & Modified
### Backend (`backend/`)
- **Created**:
  - [backend/src/utils/mobile.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/src/utils/mobile.ts): Indian mobile normalization (`+91XXXXXXXXXX`) and MSG91 format helper (`91XXXXXXXXXX`).
  - [backend/src/services/msg91Service.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/src/services/msg91Service.ts): Official MSG91 SendOTP V5 REST integration (`/api/v5/otp`, `/api/v5/otp/retry`, `/api/v5/otp/verify`). Never fakes verification and never logs OTPs or auth keys.
- **Modified**:
  - [backend/src/models/User.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/src/models/User.ts): Extended with `mobileNumber` (unique sparse index), `mobileVerified`, and `mobileVerifiedAt`. Made `email` and `passwordHash` optional/sparse so email/password and mobile OTP accounts coexist in the same `users` collection.
  - [backend/src/config/env.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/src/config/env.ts) & [backend/.env.example](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/.env.example): Added `MSG91_AUTH_KEY`, `MSG91_OTP_TEMPLATE_ID`, and `MSG91_OTP_EXPIRY=5`.
  - [backend/src/validators/schemas.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/src/validators/schemas.ts): Added `sendOtpSchema` and `verifyOtpSchema`.
  - [backend/src/routes/authRoutes.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/backend/src/routes/authRoutes.ts): Added rate-limited `POST /api/auth/send-otp`, `POST /api/auth/resend-otp`, and `POST /api/auth/verify-otp`. Never issues a JWT before MSG91 verifies the OTP; never returns `passwordHash`.

### Mobile (`mobile/`)
- **Created**:
  - [mobile/app/auth/mobile-login.tsx](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app/auth/mobile-login.tsx): `+91` mobile number entry, validation, loading, error display.
  - [mobile/app/auth/verify-otp.tsx](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app/auth/verify-otp.tsx): 6-digit OTP input with auto-focus movement, backspace navigation, 30s resend countdown, verify button, and edit number option.
- **Modified**:
  - [mobile/src/services/authService.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/services/authService.ts): Added `sendOtp`, `resendOtp`, and `verifyOtp`.
  - [mobile/src/features/auth/authStore.ts](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/src/features/auth/authStore.ts): Added `sendOtp`, `resendOtp`, and `verifyOtp` (stores JWT in `expo-secure-store` and triggers idempotent guest Jap sync).
  - [mobile/app/auth/welcome.tsx](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app/auth/welcome.tsx): Added **Login with Mobile OTP** button.
  - [mobile/app/_layout.tsx](file:///c:/Users/Administrator/Desktop/Radha_Name/mobile/app/_layout.tsx): Registered `auth/mobile-login` and `auth/verify-otp`.

## 2. Build & Test Results
| Check | Result |
|---|---|
| `npm.cmd --prefix backend run build` (`tsc`) | **PASS** |
| `npm.cmd --prefix backend test` | **PASS (5/5)** |
| `npm.cmd --prefix mobile run typecheck` (`tsc --noEmit`) | **PASS** |
| `npm.cmd --prefix mobile test` | **PASS (2/2)** |
| Real SMS OTP Delivery & Verification | **NOT EXECUTED** (`MSG91_AUTH_KEY` and `MSG91_OTP_TEMPLATE_ID` are not yet set in `backend/.env`) |

## 3. Required Configuration to Test Real SMS
Add the following to `backend/.env` (do not commit):
```env
MSG91_AUTH_KEY=your_msg91_auth_key
MSG91_OTP_TEMPLATE_ID=your_msg91_dlt_otp_template_id
MSG91_OTP_EXPIRY=5
```
If these are omitted, the backend honestly returns `503 MSG91_NOT_CONFIGURED` instead of faking OTP delivery or verification.
