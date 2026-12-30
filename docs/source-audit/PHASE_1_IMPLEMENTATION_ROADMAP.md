# 10. Phase 1 Implementation Roadmap

## Target Directory Structure
```text
Radha_Name/
├── frontend/              # Existing Vite web demo (preserved)
├── mobile/                # New React Native + Expo app
├── backend/               # Existing Express backend (preserved & evolved)
├── ai-service/            # Future Python FastAPI service (placeholder)
├── docs/
├── package.json
└── README.md
```

## Phase-wise Execution Order
1. **Phase 1 — Expo App Shell & Core Offline Counter** (Complexity: Medium)
   - Initialize `mobile/` with Expo SDK 52+, TypeScript, Expo Router (5 bottom tabs matching web), `expo-sqlite`, `expo-haptics`.
   - Port `useAppStore.ts`, `VirtualMala.tsx` (`react-native-svg`), `NaamJapPage`, `HomePage`, and `api.ts`.
   - Verify offline counting & persistence across app restarts.
2. **Phase 2 — Native Android Volume Button & Notifications** (Complexity: High)
   - Create Expo Development Build (`expo-dev-client`) + Kotlin `VolumeButtonModule` for foreground `KEYCODE_VOLUME_UP`.
   - Implement `expo-notifications` for `RemindersPage`.
3. **Phase 3 — Granth Reader, Analytics, Journal & Audio** (Complexity: Medium)
   - Port Granth Library/Reader, Search, Analytics charts, Journal, Quiz, Collective Jap, and `expo-av` audio.
4. **Phase 4 — MongoDB Atlas & Production Auth** (Complexity: High)
   - Replace `JsonRepository` with Mongoose models, Argon2id, JWT access/refresh tokens, and `expo-secure-store`.
5. **Phase 5 — Python FastAPI AI Service** (Complexity: High)
   - Build independent `ai-service/` with embeddings, vector search, and RAG over verified scriptures.
