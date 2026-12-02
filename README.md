# Orelli Paris — Split Next.js Frontend & Node.js Backend

## Architecture
- **`frontend/`**: Standalone Next.js 15 + React 19 storefront & admin UI (default port `3000`). Proxies `/api/*` and `/uploads/*` to `BACKEND_URL` via `next.config.mjs`.
- **`backend/`**: Standalone Node.js + Express + TypeScript API server connected to MySQL (`mysql2` / Drizzle schema), handling Razorpay checkout/webhooks, Shiprocket courier API/webhooks, PDF invoices (`@react-pdf/renderer`), Resend emails, HMAC-signed admin auth, and `multer` media uploads (default port `4000`).
- **`database/`**: phpMyAdmin-ready MySQL dump ([database/orelli_paris.sql](database/orelli_paris.sql)).

## Environment Setup
1. Import `database/orelli_paris.sql` via phpMyAdmin into your MySQL database.
2. Create `backend/.env` from `backend/.env.example` (`PORT`, `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_AUTH_SECRET`, `RAZORPAY_*`, `SHIPROCKET_*`, `RESEND_API_KEY`, `EMAIL_FROM`, `CORS_ORIGIN`).
3. Create `frontend/.env.local` from `frontend/.env.example` (`NEXT_PUBLIC_SITE_URL`, `BACKEND_URL`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`).

## Build & Run
```bash
npm run install:all
npm run build
# Terminal 1 (Backend Node API - port 4000)
npm run start:backend
# Terminal 2 (Frontend Next.js - port 3000)
npm run start:frontend
```
