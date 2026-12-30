# 1. Project Overview — Radha Naam (Demo v0.1)

## Identity
- **Project Name**: Radha Naam — Digital Naam Jap & Spiritual Knowledge Platform
- **Current Version**: `0.1.0` (Client-presentation demo)
- **Workspace Root**: `c:\Users\Administrator\Desktop\Radha_Name`

## Current Technology Stack
- **Frontend (`frontend/`, port `5180`)**: React `^18.3.1`, Vite `^6.0.6`, TypeScript `^5.7.2`, Tailwind CSS `^4.0.0`, Zustand `^5.0.2`, React Router DOM `^7.1.1`, Lucide React `^0.468.0`, Framer Motion `^11.15.0`, Recharts `^2.15.0`, IndexedDB (`radha_naam_offline_db`), PWA (`public/manifest.webmanifest`, `public/sw.js`).
- **Backend (`backend/`, port `8001`)**: Node.js `v22.19.0`, Express `^4.21.2`, TypeScript `^5.7.2`, Zod `^3.24.1`, Helmet `^8.0.0`, CORS `^2.8.5`, Express Rate Limit `^7.5.0`, `tsx` `^4.19.2`.
- **Persistence**: Local JSON file (`backend/data/runtime-db.json`) via `JsonRepository` (`backend/src/repositories/jsonStore.ts`).
- **Root Orchestration**: `package.json` using `concurrently` (`setup`, `dev`, `build`, `test`, `start`).

## Target Architecture Decision (Phase 1+)
- **Android Frontend (`mobile/`)**: React Native + Expo + TypeScript + Expo Router + Zustand + Expo SQLite + Expo SecureStore.
- **Main Backend (`backend/`)**: Node.js + Express + TypeScript + MongoDB Atlas + Mongoose + Zod + JWT + Argon2id.
- **Future AI Backend (`ai-service/`)**: Independent Python + FastAPI + NLP/OCR/Embeddings/RAG/Vector Search (not implemented in Phase 0).
- **Web Demo (`frontend/`)**: Preserved intact.
