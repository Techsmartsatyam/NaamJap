# Radha Naam — Digital Naam Jap & Spiritual Knowledge Platform (Demo v0.1)

A mobile-first full-stack demonstration application integrating devotional Naam Jap counting, personal spiritual activities, verified sample scripture reading, and deterministic AI-assisted knowledge retrieval.

> **Demo Notice (Version 0.1)**: This is a client-presentation demonstration, not a production-ready release.

## Tech Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Zustand, React Router DOM, Lucide React, Framer Motion, Recharts, IndexedDB + PWA Service Worker
- **Backend**: Node.js, Express.js, TypeScript, Zod, Helmet, CORS, Express Rate Limit, Local JSON Repository

## Quick Start
```bash
npm run setup
npm run dev
```
- **Frontend**: http://localhost:5180
- **Backend**: http://localhost:8001
- **Health Check**: `GET http://localhost:8001/api/health`

## Scripts
- `npm run setup`: Install backend and frontend dependencies
- `npm run dev`: Run backend (8001) and frontend (5180) concurrently
- `npm run build`: Build backend TypeScript and frontend production bundle
- `npm run test`: Run backend API tests and frontend TypeScript typecheck
